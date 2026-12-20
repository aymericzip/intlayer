import { describe, expect, it } from 'bun:test';
import {
  getSiteOriginPattern,
  isSiteAccessLostOnNavigation,
} from './siteAccess';

describe('getSiteOriginPattern', () => {
  it('covers every page and port of the host', () => {
    expect(getSiteOriginPattern('https://example.com/fr/about?q=1')).toBe(
      'https://example.com/*'
    );
    expect(getSiteOriginPattern('http://localhost:3000/')).toBe(
      'http://localhost/*'
    );
  });

  it('returns null for non-web or invalid URLs', () => {
    expect(getSiteOriginPattern('chrome://extensions')).toBeNull();
    expect(getSiteOriginPattern('about:blank')).toBeNull();
    expect(getSiteOriginPattern('not a url')).toBeNull();
  });
});

describe('isSiteAccessLostOnNavigation', () => {
  it('always loses access in Firefox', () => {
    expect(
      isSiteAccessLostOnNavigation(
        'https://example.com/',
        'https://example.com/fr',
        { firefox: true }
      )
    ).toBe(true);
  });

  it('keeps access on same-site navigation in Chromium', () => {
    expect(
      isSiteAccessLostOnNavigation(
        'https://example.com/',
        'https://example.com/fr',
        { firefox: false }
      )
    ).toBe(false);
  });

  it('loses access on cross-site navigation in Chromium', () => {
    expect(
      isSiteAccessLostOnNavigation(
        'https://example.com/',
        'https://example.fr/',
        { firefox: false }
      )
    ).toBe(true);
    expect(
      isSiteAccessLostOnNavigation(null, 'https://example.com/', {
        firefox: false,
      })
    ).toBe(true);
  });
});
