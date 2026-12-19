import { describe, expect, it, vi } from 'bun:test';
import * as Locales from '@intlayer/types/locales';
import { createLocalizeAnchorHref } from './localizeAnchorHref';

const mockConfig = vi.hoisted(() => ({
  internationalization: {
    locales: ['en', 'fr', 'es'],
    defaultLocale: 'en',
  },
  routing: {
    mode: 'prefix-no-default',
    storage: {},
  },
}));

vi.mock('@intlayer/config/built', () => ({
  ...mockConfig,
  default: mockConfig,
}));

const localizeAnchorHref = createLocalizeAnchorHref(() => Locales.FRENCH);

describe('createLocalizeAnchorHref', () => {
  it('localizes for the current locale', () => {
    expect(localizeAnchorHref('/about')).toBe('/fr/about');
  });

  it('localizes for the locale hreflang names', () => {
    expect(localizeAnchorHref('/about', 'es')).toBe('/es/about');
    expect(localizeAnchorHref('/fr/about', 'en')).toBe('/about');
  });

  it('ignores an hreflang that is not a declared locale', () => {
    expect(localizeAnchorHref('/about', 'x-default')).toBe('/fr/about');
  });

  it('keeps values other than strings and paths it does not localize', () => {
    expect(localizeAnchorHref(undefined)).toBeUndefined();
    expect(localizeAnchorHref('#faq')).toBe('#faq');
    expect(localizeAnchorHref('/logo.png')).toBe('/logo.png');
  });
});
