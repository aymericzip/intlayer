import { describe, expect, it, vi } from 'bun:test';

vi.mock('@intlayer/config/built', () => ({
  internationalization: { locales: ['en', 'fr'], defaultLocale: 'en' },
  routing: {
    mode: 'prefix-no-default',
    rewrite: { '/about': { en: '/about', fr: '/a-propos' } },
  },
}));

import { getLocalizedPath } from './getLocalizedPath';
import { getLocalizedUrl } from './getLocalizedUrl';

describe('getLocalizedPath cache', () => {
  it('returns the same path for repeated calls relying on the configuration', () => {
    expect<string>(getLocalizedPath('/about', 'fr')).toBe('/fr/a-propos');
    expect<string>(getLocalizedPath('/about', 'fr')).toBe('/fr/a-propos');
    expect<string>(getLocalizedUrl('/about?tab=1#team', 'fr')).toBe(
      '/fr/a-propos?tab=1#team'
    );
  });

  it('keeps every locale apart', () => {
    expect<string>(getLocalizedPath('/about', 'fr')).toBe('/fr/a-propos');
    expect(getLocalizedPath('/about', 'en')).toBe('/about');
    expect(getLocalizedPath('/about')).toBe('/about');
  });

  it('never serves a cached path to a call overriding the routing', () => {
    expect(getLocalizedPath('/about', 'en')).toBe('/about');
    expect<string>(
      getLocalizedPath('/about', 'en', { mode: 'prefix-all' })
    ).toBe('/en/about');
    expect<string>(getLocalizedPath('/about', 'fr', { rewrite: {} })).toBe(
      '/fr/about'
    );
    expect(getLocalizedPath('/about', 'en')).toBe('/about');
  });

  it('ignores options set to undefined', () => {
    expect<string>(getLocalizedPath('/about', 'fr', { mode: undefined })).toBe(
      '/fr/a-propos'
    );
  });

  it('keeps currentDomain from bypassing the cache', () => {
    expect<string>(
      getLocalizedPath('/about', 'fr', { currentDomain: 'intlayer.org' })
    ).toBe('/fr/a-propos');
  });

  it('stays correct once the cache fills up and is cleared', () => {
    for (let index = 0; index < 1500; index++) {
      expect<string>(getLocalizedPath(`/page-${index}`, 'fr')).toBe(
        `/fr/page-${index}`
      );
    }

    expect<string>(getLocalizedPath('/about', 'fr')).toBe('/fr/a-propos');
    expect<string>(getLocalizedPath('/page-1499', 'fr')).toBe('/fr/page-1499');
  });
});
