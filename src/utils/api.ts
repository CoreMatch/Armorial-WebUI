import {
  clearAuthCookies,
  getAuthToken,
  getRefreshToken,
  getAccountSession,
  updateTokens,
} from './cookie';
import { BackendUrl } from './config';

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  code?: string;
  meta?: {
    request_id: string;
    [key: string]: unknown;
  };
}

const CLIENT_ID = 'hrpauth-webui';

let refreshInFlight: { session: string | null; result: Promise<string> } | undefined;

function refreshForSession(session: string | null): Promise<string> {
  if (refreshInFlight?.session === session) return refreshInFlight.result;
  const result = tryRefreshToken().finally(() => {
    if (refreshInFlight?.result === result) refreshInFlight = undefined;
  });
  refreshInFlight = { session, result };
  return result;
}

async function tryRefreshToken(): Promise<string> {
  const session = getAccountSession();
  const refreshToken = getRefreshToken();
  if (!refreshToken) {
    throw new Error('no_refresh_token');
  }

  const response = await fetch(`${BackendUrl}/oauth/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      grant_type: 'refresh_token',
      refresh_token: refreshToken,
      client_id: CLIENT_ID,
    }),
  });

  const body = await response.json().catch(() => null);
  if (session !== getAccountSession()) throw new Error('session_changed');
  const currentAccessToken = getAuthToken();
  if (refreshToken !== getRefreshToken() && currentAccessToken) return currentAccessToken;

  if (!response.ok || !body?.success) {
    throw new Error(body?.message || `refresh_failed_${response.status}`);
  }

  const data = body.data;
  const newAccessToken = data?.access_token;
  const newRefreshToken = data?.refresh_token;

  if (!newAccessToken) {
    throw new Error('no_access_token_in_refresh');
  }

  updateTokens(newAccessToken, newRefreshToken);

  return newAccessToken;
}

function redirectToLogin(): void {
  clearAuthCookies();
  if (window.location.pathname !== '/login') {
    window.location.href = '/login' + (['/vicar', '/desktop'].includes(window.location.pathname) ? window.location.hash : '');
  }
}

async function fetchWithAuth(
  url: string,
  options: RequestInit
): Promise<Response> {
  const headers = new Headers(options.headers);
  const token = getAuthToken();

  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  return fetch(url, { ...options, headers });
}

export async function request<T = unknown>(
  url: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const session = getAccountSession();
  const accessToken = getAuthToken();
  const sessionChanged = () => session !== getAccountSession();
  const staleSession = { success: false, message: '', code: 'session_changed' };
  try {
    let response = await fetchWithAuth(url, options);

    // If 401, we need to check if it's a token issue or just a wrong password/invalid credentials
    if (sessionChanged()) return staleSession;
    if (response.status === 401) {
      const clonedResponse = response.clone();
      const body = await clonedResponse.json().catch(() => null);

      // If it's a public auth endpoint, don't trigger "expired session" logic
      const isAuthEndpoint = url.includes('/oauth/login-ticket') || 
                             url.includes('/totp/verify') || 
                             url.includes('/webauthn/login/finish') ||
                             url.includes('/email-2fa/verify') ||
                             url.includes('/user/security/recovery-key/verify') ||
                             url.includes('/register') ||
                             url.includes('/forgot-password') ||
                             url.includes('/reset-password');

      if (isAuthEndpoint) {
        // For auth endpoints, 401 usually means wrong credentials. 
        // Just return the error body.
        return body || {
          success: false,
          message: `身份验证失败 (${response.status})`,
          code: 'unauthorized',
        };
      }

      if (sessionChanged()) return staleSession;
      let newToken: string;
      try {
        const currentAccessToken = getAuthToken();
        newToken = currentAccessToken && currentAccessToken !== accessToken
          ? currentAccessToken
          : await refreshForSession(session);
      } catch {
        if (sessionChanged()) return staleSession;
        redirectToLogin();
        return {
          success: false,
          message: '登录已过期，请重新登录',
          code: 'oauth_login_required',
        };
      }
      if (sessionChanged()) return staleSession;
      const retryHeaders = new Headers(options.headers);
      retryHeaders.set('Authorization', `Bearer ${newToken}`);
      response = await fetch(url, { ...options, headers: retryHeaders });
    }

    const body = await response.json().catch(() => null);
    if (sessionChanged()) return staleSession;

    if (!response.ok) {
      return {
        success: false,
        message: body?.message || `请求失败 (${response.status})`,
        code: body?.code || 'request_failed',
      };
    }

    if (!body || typeof body !== 'object') {
      return {
        success: false,
        message: '服务器返回了无效的响应',
        code: 'invalid_response',
      };
    }

    return body;
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : '网络错误',
      code: 'network_error',
    };
  }
}
