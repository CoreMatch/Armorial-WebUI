import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, expect, test, vi } from 'vitest';
import { getAccountLocale, saveAccountLocale } from '../api/user';
import LanguageSwitcher from '../components/LanguageSwitcher';
import i18n from '../i18n';

vi.mock('../api/user', () => ({ getAccountLocale: vi.fn(), saveAccountLocale: vi.fn() }));

beforeEach(async () => {
  vi.resetAllMocks();
  await i18n.changeLanguage('en');
});

test('loads the saved account language when the user signs in', async () => {
  vi.mocked(getAccountLocale).mockResolvedValue({ success: true, message: 'OK', data: { locale: 'zh-CN' } });
  const { rerender } = render(<LanguageSwitcher account={null} />);
  expect(getAccountLocale).not.toHaveBeenCalled();
  rerender(<LanguageSwitcher account="1" />);
  expect(await screen.findByRole('button', { name: '语言' })).toBeInTheDocument();
  expect(saveAccountLocale).not.toHaveBeenCalled();
});

test('persists an explicit language choice and ignores a stale account read', async () => {
  let finishRead!: (response: Awaited<ReturnType<typeof getAccountLocale>>) => void;
  vi.mocked(getAccountLocale).mockReturnValue(new Promise(resolve => { finishRead = resolve; }));
  vi.mocked(saveAccountLocale).mockResolvedValue({ success: true, message: 'OK', data: { locale: 'zh-CN' } });
  render(<LanguageSwitcher account="1" />);
  fireEvent.click(screen.getByRole('button', { name: 'Language' }));
  fireEvent.click(screen.getByRole('menuitem', { name: '简体中文' }));
  await waitFor(() => expect(saveAccountLocale).toHaveBeenCalledWith('zh-CN'));
  await act(async () => finishRead({ success: true, message: 'OK', data: { locale: 'en' } }));
  expect(getAccountLocale).toHaveBeenCalledTimes(1);
  expect(i18n.resolvedLanguage).toBe('zh-CN');
});
