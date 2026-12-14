import { setAuthCookies } from './cookie';

export function completeLogin(
  accessToken: string,
  refreshToken: string,
  uid: string,
  email: string,
  rememberMe = true,
): void {
  setAuthCookies(email, accessToken, refreshToken, uid, rememberMe);
}
