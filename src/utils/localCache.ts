export function readCache<T>(key: string): T | null {
  try {
    const value = localStorage.getItem(key);
    return value === null ? null : JSON.parse(value) as T;
  } catch {
    return null;
  }
}

export function writeCache<T>(key: string, value: T | null): void {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage may be disabled or full. The current response can still be displayed.
  }
}
