import { BackendUrl } from '../utils/config';
import { request, type ApiResponse } from '../utils/api';
import type { WebAuthnPublicKeyOptions } from './auth';
import type { SupportedLanguage } from '../i18n';

export function getAccountLocale(signal: AbortSignal) {
  return request<{ locale?: SupportedLanguage | null }>(`${BackendUrl}/user`, { method: 'POST', signal });
}

export function saveAccountLocale(locale: SupportedLanguage) {
  return request<{ locale: SupportedLanguage }>(`${BackendUrl}/user/locale`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ locale }),
  });
}

export interface ChangeEmailParams {
  new_email: string;
  totp_code?: string;
  email_code?: string;
  recovery_key?: string;
  webauthn?: {
    flow_id: string;
    credential: Record<string, unknown>;
  };
}

export async function sendChangeEmailCode(): Promise<ApiResponse> {
  return request(`${BackendUrl}/user/security/change-email/send-code`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  });
}

export async function changeEmail(params: ChangeEmailParams): Promise<ApiResponse> {
  return request(`${BackendUrl}/user/security/change-email`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
}

export async function beginWebAuthnSudo(): Promise<ApiResponse<{ flow_id: string; options: WebAuthnPublicKeyOptions }>> {
  return request(`${BackendUrl}/user/security/change-email/webauthn-begin`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  });
}
