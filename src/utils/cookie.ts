import { clearAccount, readAccount, startAccount, updateAccount } from './accountCache';
import type { CookieOptions } from '../global';

export function setCookie(name: string, value: string, options: CookieOptions = {}): void {
  const { expires, maxAge, domain, path = '/', secure, httpOnly, sameSite = 'lax' } = options;

  let cookieString = `${encodeURIComponent(name)}=${encodeURIComponent(value)}`;

  if (expires) {
    cookieString += `; expires=${expires.toUTCString()}`;
  }

  if (maxAge !== undefined) {
    cookieString += `; max-age=${maxAge}`;
  }

  if (domain) {
    cookieString += `; domain=${domain}`;
  }

  cookieString += `; path=${path}`;

  if (secure) {
    cookieString += '; secure';
  }

  if (httpOnly) {
    cookieString += '; httponly';
  }

  cookieString += `; samesite=${sameSite}`;

  document.cookie = cookieString;
}

export function getCookie(name: string): string | null {
  const nameEQ = `${encodeURIComponent(name)}=`;
  const cookies = document.cookie.split(';');

  for (let i = 0; i < cookies.length; i++) {
    let cookie = cookies[i];
    while (cookie.charAt(0) === ' ') {
      cookie = cookie.substring(1, cookie.length);
    }
    if (cookie.indexOf(nameEQ) === 0) {
      return decodeURIComponent(cookie.substring(nameEQ.length, cookie.length));
    }
  }

  return null;
}

export function deleteCookie(name: string, options: Pick<CookieOptions, 'domain' | 'path'> = {}): void {
  const { domain, path = '/' } = options;

  let cookieString = `${encodeURIComponent(name)}=; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
  cookieString += `; path=${path}`;

  if (domain) {
    cookieString += `; domain=${domain}`;
  }

  document.cookie = cookieString;
}

const legacyAccountCookies = ['user_email', 'uid', 'verified', 'totp_enabled', 'mbe_enabled'];

function removeLegacyAccountCookies(): void {
  legacyAccountCookies.forEach((name) => deleteCookie(name));
}

function authCookieOptions(remember: boolean): CookieOptions {
  const expires = remember ? new Date() : undefined;
  expires?.setFullYear(expires.getFullYear() + 10);
  return { expires, secure: window.location.protocol === 'https' };
}

export function getAccountSession(): string | null {
  return getAuthToken() || getRefreshToken() ? readAccount()?.session ?? null : null;
}

export function initializeAccount(): void {
  if (!getAuthToken() && !getRefreshToken()) {
    clearAuthCookies();
    return;
  }
  if (!readAccount()) {
    startAccount({
      email: getCookie('user_email') ?? undefined,
      uid: getCookie('uid') ?? undefined,
      verified: readLegacyFlag('verified'),
      totpEnabled: readLegacyFlag('totp_enabled'),
      mbeEnabled: readLegacyFlag('mbe_enabled'),
    });
  }
  removeLegacyAccountCookies();
}

function readLegacyFlag(name: string): boolean | undefined {
  const value = getCookie(name);
  return value === null ? undefined : value === 'true';
}

export function setAuthCookies(
  email: string,
  accessToken: string,
  refreshToken: string,
  uid: string,
  remember = true,
): void {
  removeLegacyAccountCookies();
  const options = authCookieOptions(remember);
  setCookie('access_token', accessToken, options);
  setCookie('refresh_token', refreshToken, options);
  setCookie('remember_login', String(remember), options);
  startAccount({ email, uid });
}

export function getVerified(): boolean | undefined {
  return getAccountSession() ? readAccount()?.verified : undefined;
}

export function setVerified(verified: boolean): void {
  if (getAccountSession()) updateAccount({ verified });
}

export function getTotpEnabled(): boolean | undefined {
  return getAccountSession() ? readAccount()?.totpEnabled : undefined;
}

export function setTotpEnabled(totpEnabled: boolean): void {
  if (getAccountSession()) updateAccount({ totpEnabled });
}

export function getMbeEnabled(): boolean | undefined {
  return getAccountSession() ? readAccount()?.mbeEnabled : undefined;
}

export function setMbeEnabled(mbeEnabled: boolean): void {
  if (getAccountSession()) updateAccount({ mbeEnabled });
}

export function updateTokens(accessToken: string, refreshToken?: string): void {
  const options = authCookieOptions(getRememberLogin());
  setCookie('access_token', accessToken, options);
  if (refreshToken) setCookie('refresh_token', refreshToken, options);
}

export function getRememberLogin(): boolean {
  return getCookie('remember_login') === 'true';
}

export function clearAuthCookies(): void {
  deleteCookie('access_token');
  deleteCookie('refresh_token');
  deleteCookie('remember_login');
  removeLegacyAccountCookies();
  clearAccount();
}

export function getAuthToken(): string | null {
  return getCookie('access_token') || null;
}

export function getRefreshToken(): string | null {
  return getCookie('refresh_token') || null;
}

export function getUserEmail(): string | null {
  return getAccountSession() ? readAccount()?.email || null : null;
}

export function getUid(): string | null {
  return getAccountSession() ? readAccount()?.uid || null : null;
}
