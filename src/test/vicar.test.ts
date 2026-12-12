import { expect, it } from 'vitest';
import { loginDestination } from '../utils/vicar';

it.each(['', 'telegram.', 'discord.'])('preserves Vicar tickets after login for %s', platform => {
  for (const action of ['', 'whisper.']) {
    const hash = '#' + platform + action + 'a_B-'.repeat(8);
    expect(loginDestination(hash)).toBe('/vicar' + hash);
  }
  if (platform) expect(loginDestination('#' + platform)).toBe('/vicar#' + platform);
});

it.each(['', '#discord.bad', '#telegram.whisper.', '#unknown.' + 'a'.repeat(32), '#//example.org'])(
  'uses the dashboard for unrelated hashes %s', hash => {
    expect(loginDestination(hash)).toBe('/dash');
  },
);
