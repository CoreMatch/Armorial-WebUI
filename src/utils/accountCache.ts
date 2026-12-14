import { readCache, writeCache } from './localCache';

export const ACCOUNT_CACHE_KEY = 'armorial-account-v1';
export const ACCOUNT_SESSION_EVENT = 'armorial-account-session';

interface AccountCache {
  session: string;
  email?: string;
  uid?: string;
  verified?: boolean;
  totpEnabled?: boolean;
  mbeEnabled?: boolean;
  data: Record<string, unknown>;
}

type AccountDetails = Partial<Omit<AccountCache, 'session' | 'data'>>;
let inMemoryAccount: AccountCache | null = null;

export function readAccount(): AccountCache | null {
  const account = readCache<AccountCache>(ACCOUNT_CACHE_KEY);
  return typeof account?.session === 'string' && account.data ? account : inMemoryAccount;
}

function writeAccount(value: AccountCache | null): void {
  writeCache(ACCOUNT_CACHE_KEY, value);
  inMemoryAccount = readCache<AccountCache>(ACCOUNT_CACHE_KEY) === null ? value : null;
}

export function startAccount(details: AccountDetails): void {
  writeAccount(null);
  writeAccount({ session: crypto.randomUUID?.() ?? String(Math.random()), data: {}, ...details });
  window.dispatchEvent(new Event(ACCOUNT_SESSION_EVENT));
}

export function clearAccount(): void {
  writeAccount(null);
  window.dispatchEvent(new Event(ACCOUNT_SESSION_EVENT));
}

export function updateAccount(details: AccountDetails): void {
  const current = readAccount();
  if (current) writeAccount({ ...current, ...details });
}

export function readAccountData<T>(key: string): T | null {
  return (readAccount()?.data[key] as T | undefined) ?? null;
}

export function writeAccountData<T>(key: string, value: T | null): void {
  const current = readAccount();
  if (current) writeAccount({ ...current, data: { ...current.data, [key]: value } });
}
