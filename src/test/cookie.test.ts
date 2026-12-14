import { describe, it, expect, beforeEach } from 'vitest';
import {
  setCookie,
  getCookie,
  deleteCookie,
  setAuthCookies,
  getAuthToken,
  getUserEmail,
  getUid,
  clearAuthCookies,
  getVerified,
  getTotpEnabled,
  updateTokens,
  initializeAccount,
  getRememberLogin,
  setVerified,
  setTotpEnabled
} from '../utils/cookie';

const clearAllCookies = (): void => {
  document.cookie.split(';').forEach((cookie) => {
    const name = cookie.split('=')[0].trim();
    if (name) {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
    }
  });
};

describe('cookie utilities', () => {
  beforeEach(() => {
    clearAllCookies();
    localStorage.clear();
  });

  describe('setCookie / getCookie', () => {
    it('sets and reads a simple cookie', () => {
      setCookie('foo', 'bar');
      expect(getCookie('foo')).toBe('bar');
    });

    it('returns null for missing cookies', () => {
      expect(getCookie('missing')).toBeNull();
    });

    it('encodes and decodes special characters', () => {
      setCookie('email', 'a@b.com');
      expect(getCookie('email')).toBe('a@b.com');
    });
  });

  describe('deleteCookie', () => {
    it('removes an existing cookie', () => {
      setCookie('foo', 'bar');
      expect(getCookie('foo')).toBe('bar');
      deleteCookie('foo');
      expect(getCookie('foo')).toBeNull();
    });
  });

  describe('setAuthCookies', () => {
    it('stores only the remember choice and tokens in cookies', () => {
      setAuthCookies('user@example.com', 'access123', 'refresh456', '42');
      expect(getUserEmail()).toBe('user@example.com');
      expect(getUid()).toBe('42');
      expect(getAuthToken()).toBe('access123');
      expect(document.cookie.split('; ').map((cookie) => cookie.split('=')[0]).sort())
        .toEqual(['access_token', 'refresh_token', 'remember_login']);
      expect(JSON.stringify(localStorage)).not.toContain('access123');
      expect(JSON.stringify(localStorage)).not.toContain('refresh456');
    });

    it('persists verified and totp flags when provided', () => {
      setAuthCookies('user@example.com', 'access123', 'refresh456', '42');
      setVerified(true);
      setTotpEnabled(false);
      expect(getVerified()).toBe(true);
      expect(getTotpEnabled()).toBe(false);
    });

    it('does not set verified/totp cookies when omitted', () => {
      setAuthCookies('user@example.com', 'access123', 'refresh456', '42');
      expect(getVerified()).toBeUndefined();
      expect(getTotpEnabled()).toBeUndefined();
    });

    it('keeps the selected remember preference when tokens rotate', () => {
      setAuthCookies('user@example.com', 'old-access', 'old-refresh', '42', false);
      updateTokens('new-access', 'new-refresh');
      expect(getRememberLogin()).toBe(false);
      expect(getCookie('refresh_token')).toBe('new-refresh');
      expect(getUid()).toBe('42');
    });

    it('migrates legacy account cookies without dropping tokens', () => {
      setCookie('access_token', 'old-access');
      setCookie('uid', '42');
      setCookie('user_email', 'user@example.com');
      setCookie('verified', 'true');
      setCookie('totp_enabled', 'false');
      initializeAccount();
      expect(getAuthToken()).toBe('old-access');
      expect(getUid()).toBe('42');
      expect(getUserEmail()).toBe('user@example.com');
      expect(getVerified()).toBe(true);
      expect(getTotpEnabled()).toBe(false);
      expect(document.cookie).toBe('access_token=old-access');
    });
  });

  describe('getAuthToken / getUid', () => {
    it('returns null when access_token cookie is missing', () => {
      expect(getAuthToken()).toBeNull();
      expect(getUid()).toBeNull();
    });
  });

  describe('setTotpEnabled / clearAuthCookies', () => {
    it('stores the TOTP flag in the signed-in account cache', () => {
      setAuthCookies('user@example.com', 'access123', 'refresh456', '42');
      setTotpEnabled(true);
      expect(getTotpEnabled()).toBe(true);
      setTotpEnabled(false);
      expect(getTotpEnabled()).toBe(false);
      expect(getCookie('totp_enabled')).toBeNull();
    });

    it('clears all auth-related cookies', () => {
      setAuthCookies('user@example.com', 'access123', 'refresh456', '42');
      setVerified(true);
      setTotpEnabled(true);
      clearAuthCookies();
      expect(getUserEmail()).toBeNull();
      expect(getUid()).toBeNull();
      expect(getAuthToken()).toBeNull();
      expect(getVerified()).toBeUndefined();
      expect(getTotpEnabled()).toBeUndefined();
    });
  });
});
