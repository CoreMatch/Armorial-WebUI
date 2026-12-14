import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import Profile from '../pages/Profile';
import '../i18n';
import { clearAuthCookies, setAuthCookies } from '../utils/cookie';
import { dataCache } from '../utils/dataCache';

function pendingResponse() {
  let respond!: (response: Response) => void;
  const pending = new Promise<Response>((resolve) => { respond = resolve; });
  vi.stubGlobal('fetch', vi.fn(() => pending));
  return (username: string) => respond(Response.json({
    success: true,
    data: { username, email: 'user@example.com', uid: 42, verified: true },
  }));
}

beforeEach(() => {
  clearAuthCookies();
  setAuthCookies('user@example.com', 'access', 'refresh', '42');
});

afterEach(() => {
  clearAuthCookies();
  vi.unstubAllGlobals();
});

test('renders the saved profile while a fresh request is pending', async () => {
  dataCache.setUser({ username: 'Cached name', email: 'user@example.com', uid: 42, verified: true });
  const respond = pendingResponse();

  render(<Profile />);
  expect(screen.getByText('Cached name')).toBeInTheDocument();
  expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();

  await act(async () => respond('New name'));
  expect(screen.getByText('New name')).toBeInTheDocument();
  expect(dataCache.getUser()?.username).toBe('New name');
});

test('ignores a pending profile result after signing into a different account', async () => {
  const respond = pendingResponse();
  const result = dataCache.refreshUser();

  setAuthCookies('other@example.com', 'other-access', 'other-refresh', '43');
  respond('Previous account');

  expect(await result).toBeNull();
  expect(dataCache.getUser()).toBeNull();
});
