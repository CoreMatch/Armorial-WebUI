import { BackendUrl } from '../utils/config';
import { request, type ApiResponse } from '../utils/api';
import type { LoginResponse, LoginTicketResponse } from './auth';
import type { RegisterRequest } from '../types/register';

export type ExternalEntrypoint = 'login' | 'register';

export interface ExternalProvider {
  id: string;
  labels: Record<string, string>;
  icon: 'generic';
  actions: ExternalEntrypoint[];
}

export interface ExternalStart {
  flow_id: string;
  browser_proof: string;
  authorization_url: string;
  expires_in: number;
}

export type ExternalLoginResult = (LoginResponse & { outcome: 'signed_in' })
  | (LoginTicketResponse & { outcome: 'factor_required'; login_ticket: string });
export type ExternalAuthOutcome = ExternalLoginResult
  | { outcome: 'registration_required'; provider_id: string; can_link_existing_account: boolean }
  | { outcome: 'canceled' };

async function publicRequest<T>(path: string, body?: object, signal?: AbortSignal): Promise<ApiResponse<T>> {
  const response = await fetch(BackendUrl + path, {
    ...(body && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
    cache: 'no-store',
    signal,
  });
  const result = await response.json() as ApiResponse<T>;
  return response.ok ? result : { ...result, success: false };
}

const flowPath = (id: string) => '/external-auth/flows/' + encodeURIComponent(id);

export const externalAuth = {
  providers: (signal: AbortSignal) => publicRequest<{ providers: ExternalProvider[] }>('/external-auth/providers', undefined, signal),
  start: (provider_id: string, entrypoint: ExternalEntrypoint) =>
    publicRequest<ExternalStart>('/external-auth/flows', { provider_id, entrypoint }),
  resume: (id: string, browser_proof: string, receipt: string) =>
    publicRequest<ExternalAuthOutcome>(flowPath(id) + '/resume', { browser_proof, receipt }),
  register: (id: string, browser_proof: string, fields: Omit<RegisterRequest, 'password2'>) =>
    publicRequest<ExternalLoginResult>(flowPath(id) + '/register', { browser_proof, ...fields }),
  cancel: (id: string, browser_proof: string) =>
    publicRequest(flowPath(id) + '/cancel', { browser_proof }),
  prepareLink: (id: string, browser_proof: string) =>
    request<{ confirmation_id: string; account: string }>(BackendUrl + flowPath(id) + '/link/prepare', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ browser_proof }),
    }),
  link: (id: string, browser_proof: string, confirmation_id: string) =>
    request(BackendUrl + flowPath(id) + '/link', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ browser_proof, confirmation_id, confirmed: true }),
    }),
};

export async function externalSiteIdentity(accessToken: string) {
  const response = await fetch(BackendUrl + '/user', {
    method: 'POST', headers: { Authorization: 'Bearer ' + accessToken }, cache: 'no-store',
  });
  const result = await response.json() as ApiResponse<{ uid: number | string; email: string }>;
  if (!response.ok || !result.success || !result.data?.email || result.data.uid == null) {
    throw new Error('external_site_identity_unavailable');
  }
  return { email: result.data.email, uid: String(result.data.uid) };
}
