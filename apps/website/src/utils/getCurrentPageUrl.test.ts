import { describe, expect, it } from 'bun:test';
import { getCurrentPageUrl } from './getCurrentPageUrl';

describe('getCurrentPageUrl', () => {
  it('keeps the section and leaves the query string out', () => {
    expect(
      getCurrentPageUrl(
        new URL('https://intlayer.org/fr/doc/cli?token=secret#install')
      )
    ).toBe('https://intlayer.org/fr/doc/cli#install');
  });
});
