import { request } from './api';
import { BackendUrl } from './config';
import type {
  TwoFactorStatusResponse,
  WebAuthnCredentialListResponse,
  WebAuthnCredentialRecord,
} from '../api/auth';
import { getAccountSession } from './cookie';
import { readAccountData, updateAccount, writeAccountData } from './accountCache';

export interface UserData {
  email: string;
  username: string;
  avatar?: string;
  verified?: boolean;
  totp_enabled?: boolean;
  webauthn_2fa_enabled?: boolean;
  recovery_key_enabled?: boolean;
  email_2fa_enabled?: boolean;
  uid?: number;
  mbe?: boolean;
  mojang_uuid?: string | null;
  skin_sync?: boolean;
}

interface MojangProfile {
  id: string;
  name: string;
  has_cape: boolean;
}

function read<T>(key: string): T | null {
  return getAccountSession() ? readAccountData<T>(key) : null;
}

function write<T>(key: string, value: T | null): void {
  if (getAccountSession()) writeAccountData(key, value);
}

let userRequest: { session: string; url: string; result: Promise<UserData | null> } | undefined;

export const dataCache = {
  getUser: () => read<UserData>('user'),
  getTwoFactorStatus: () => read<TwoFactorStatusResponse>('twoFactorStatus'),
  getWebauthnCredentials: () => read<WebAuthnCredentialListResponse | WebAuthnCredentialRecord[]>('webauthnCredentials'),
  getMojangProfile: () => read<MojangProfile>('mojangProfile'),

  setUser: (user: UserData) => {
    if (!getAccountSession()) return;
    const {
      email, username, avatar, verified, uid, totp_enabled, webauthn_2fa_enabled,
      recovery_key_enabled, email_2fa_enabled, mbe, mojang_uuid, skin_sync,
    } = user;
    write('user', {
      email, username, avatar, verified, uid, totp_enabled, webauthn_2fa_enabled,
      recovery_key_enabled, email_2fa_enabled, mbe, mojang_uuid, skin_sync,
    });
    updateAccount({
      email,
      ...(uid == null ? {} : { uid: String(uid) }),
      ...(verified === undefined ? {} : { verified }),
    });
  },

  setTwoFactorStatus: (status: TwoFactorStatusResponse) => {
    const {
      totp_enabled, webauthn_2fa_enabled, webauthn_credentials, recovery_key_enabled, email_2fa_enabled,
    } = status;
    write('twoFactorStatus', {
      totp_enabled, webauthn_2fa_enabled, webauthn_credentials, recovery_key_enabled, email_2fa_enabled,
    });
  },

  setWebauthnCredentials: (value: WebAuthnCredentialListResponse | WebAuthnCredentialRecord[]) => {
    const records = Array.isArray(value) ? value : value.credentials;
    const credentials = records?.map(({ id, name, created_at, updated_at, last_used_at }) => ({
      id, name, created_at, updated_at, last_used_at,
    }));
    write('webauthnCredentials', Array.isArray(value) ? credentials : {
      credentials, enabled: value.enabled, available: value.available,
    });
  },

  setMojangProfile: (profile: MojangProfile | null) => {
    write('mojangProfile', profile ? { id: profile.id, name: profile.name, has_cape: profile.has_cape } : null);
  },

  refreshUser: () => {
    const session = getAccountSession();
    if (!session) return Promise.resolve(null);
    const url = `${BackendUrl}/user`;
    if (userRequest?.session === session && userRequest.url === url) return userRequest.result;
    const result = request<UserData>(url, { method: 'POST', cache: 'no-store' }).then((response) => {
      if (!response.success || !response.data || getAccountSession() !== session) return null;
      const user = { ...dataCache.getUser(), ...response.data };
      dataCache.setUser(user);
      return user;
    }).finally(() => {
      if (userRequest?.result === result) userRequest = undefined;
    });
    userRequest = { session, url, result };
    return result;
  },
};
