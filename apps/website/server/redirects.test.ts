/* @vitest-environment node */

import { describe, expect, it } from 'bun:test';
import redirects from './middleware/1.redirects';

/** Returns the `Location` header of the redirect issued for `path`, if any. */
const getRedirectLocation = (path: string): string | null | undefined =>
  redirects({ path })?.headers.get('Location');

describe('redirects middleware', () => {
  it('redirects the merged i18n-meaning post, keeping the locale prefix', () => {
    expect(getRedirectLocation('/blog/i18n-meaning')).toBe(
      '/blog/what-is-internationalization'
    );
    expect(getRedirectLocation('/zh/blog/i18n-meaning')).toBe(
      '/zh/blog/what-is-internationalization'
    );
  });

  it('redirects removed framework posts to their replacement', () => {
    expect(
      getRedirectLocation('/pt/blog/i18n-technologies/frameworks/react-native')
    ).toBe('/pt/doc/environment/react-native-and-expo');
    expect(
      getRedirectLocation('/blog/i18n-technologies/frameworks/react')
    ).toBe('/blog/how-to-pick-react-i18n-library');
  });

  it('redirects merged next-intl / next-i18next docs and the vue benchmark', () => {
    expect(getRedirectLocation('/fr/doc/next-intl')).toBe(
      '/fr/blog/intlayer-with-next-intl'
    );
    expect(getRedirectLocation('/doc/next-i18next')).toBe(
      '/blog/intlayer-with-next-i18next'
    );
    expect(getRedirectLocation('/blog/vue-i18n-vs-intlayer-benchmark')).toBe(
      '/blog/vue-i18n-vs-intlayer'
    );
  });

  it('redirects the legacy uppercase Page Router doc slug', () => {
    expect(
      getRedirectLocation('/doc/environment/nextjs/next-with-Page-Router')
    ).toBe('/doc/environment/nextjs/next-with-page-router');
  });

  it('redirects the removed intlayer-cli package doc to @intlayer/cli', () => {
    expect(getRedirectLocation('/doc/packages/intlayer-cli/exports')).toBe(
      '/doc/packages/@intlayer/cli/exports'
    );
    expect(getRedirectLocation('/ja/doc/packages/intlayer-cli')).toBe(
      '/ja/doc/packages/@intlayer/cli/exports'
    );
  });

  it('redirects the intlayer function docs removed in v10', () => {
    expect(
      getRedirectLocation('/fr/doc/packages/intlayer/getIntlayerAsync')
    ).toBe('/fr/doc/packages/intlayer/getIntlayer');
    expect(getRedirectLocation('/doc/packages/intlayer/getConfiguration')).toBe(
      '/doc/concept/configuration'
    );
  });

  it('matches paths carrying a query string or trailing slash', () => {
    expect(getRedirectLocation('/blog/i18n-meaning?utm_source=x')).toBe(
      '/blog/what-is-internationalization?utm_source=x'
    );
    expect(getRedirectLocation('/fr/blog/i18n-meaning/')).toBe(
      '/fr/blog/what-is-internationalization'
    );
  });

  it('permanently redirects the former CMS documentation and Markdown links', () => {
    for (const [source, destination] of [
      ['/studio.md', '/studio'],
      ['/cms.md', '/cms'],
      ['/fr/cms.md?ref=home', '/fr/cms?ref=home'],
      ['/en-GB/doc/concept/cms', '/en-GB/doc/concept/studio'],
      ['/doc/concept/cms.md', '/doc/concept/studio.md'],
      ['/ar/doc/raw/concept/cms', '/ar/doc/raw/concept/studio'],
    ] as const) {
      const response = redirects({ path: source });
      expect(response?.status).toBe(301);
      expect(response?.headers.get('Location')).toBe(destination);
      expect(redirects({ path: destination })).toBeUndefined();
    }
  });

  it('keeps the query string on links to the Studio application', () => {
    expect(getRedirectLocation('/fr/pricing?plan=team')).toBe(
      'https://studio.intlayer.org/pricing?plan=team'
    );
    expect(getRedirectLocation('/dashboard/projects?tab=1')).toBe(
      'https://studio.intlayer.org/projects?tab=1'
    );
  });

  it('issues permanent redirects', () => {
    expect(redirects({ path: '/blog/i18n-meaning' })?.status).toBe(301);
  });

  it('leaves live pages untouched', () => {
    expect(
      redirects({ path: '/blog/what-is-internationalization' })
    ).toBeUndefined();
  });
});
