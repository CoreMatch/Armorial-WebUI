import '../i18n';
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ReactNode } from 'react';
import SdkContributions from '../components/SdkContributions';
import { sdkContributionsForSurface } from '../generated/sdk-contributions';
import type { SdkContributionItem } from '../types/generated-sdk';

vi.mock('../generated/sdk-contributions', () => ({
  sdkContributionsForSurface: vi.fn(),
}));

const mockedContributionsForSurface = vi.mocked(sdkContributionsForSurface);

function contribution(key: string, element: ReactNode): SdkContributionItem {
  return {
    key,
    service: key.split(':')[0],
    id: key.split(':')[1],
    surface: 'register.providers',
    loadOrder: 0,
    element,
  };
}

describe('SdkContributions', () => {
  beforeEach(() => {
    mockedContributionsForSurface.mockReset();
  });

  it('renders nothing when the surface has no contributions', () => {
    mockedContributionsForSurface.mockReturnValue([]);
    const { container } = render(<SdkContributions surface="register.providers" />);
    expect(container).toBeEmptyDOMElement();
  });

  it('renders contributions for the requested surface', () => {
    mockedContributionsForSurface.mockReturnValue([
      contribution('identity:github', <button type="button">GitHub</button>),
      contribution('identity:discord', <button type="button">Discord</button>),
    ]);

    render(<SdkContributions surface="register.providers" dividerLabel="or continue with" />);

    expect(screen.getByRole('button', { name: 'GitHub' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Discord' })).toBeInTheDocument();
    expect(screen.getByText('or continue with')).toBeInTheDocument();
    expect(mockedContributionsForSurface).toHaveBeenCalledWith('register.providers');
  });

  it('isolates a failed contribution from the rest of the surface', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    function BrokenContribution(): ReactNode {
      throw new Error('broken contribution');
    }
    mockedContributionsForSurface.mockReturnValue([
      contribution('identity:broken', <BrokenContribution />),
      contribution('identity:github', <button type="button">GitHub</button>),
    ]);

    render(<SdkContributions surface="register.providers" />);

    expect(screen.getByText('This option is temporarily unavailable')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'GitHub' })).toBeInTheDocument();
    consoleError.mockRestore();
  });
});
