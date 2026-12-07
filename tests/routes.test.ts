import { describe, expect, it } from 'vitest';
import { routeFromPathname, toAppPath } from '../src/lib/routes';

describe('app routing paths', () => {
  it('prefixes routes with the configured project base', () => {
    expect(toAppPath('/', '/ahi-evran-makine/')).toBe('/ahi-evran-makine/');
    expect(toAppPath('/leaderboard', '/ahi-evran-makine/')).toBe('/ahi-evran-makine/leaderboard');
  });

  it('normalizes GitHub Pages paths before route matching', () => {
    expect(routeFromPathname('/ahi-evran-makine/', '/ahi-evran-makine/')).toBe('/');
    expect(routeFromPathname('/ahi-evran-makine/game/random', '/ahi-evran-makine/')).toBe('/game/random');
    expect(routeFromPathname('/ahi-evran-makine/history/', '/ahi-evran-makine/')).toBe('/history');
  });

  it('preserves root deployment paths', () => {
    expect(toAppPath('/chat', '/')).toBe('/chat');
    expect(routeFromPathname('/chat', '/')).toBe('/chat');
  });
});
