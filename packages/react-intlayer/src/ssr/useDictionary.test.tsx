import { afterEach, describe, expect, it, vi } from 'bun:test';
import { CLIENT_DICTIONARY_CHUNKS_GLOBAL } from '@intlayer/config/defaultValues';
import type { Dictionary } from '@intlayer/types/dictionary';
import type { FC } from 'react';
import { renderToString } from 'react-dom/server';

vi.hoisted(() => {
  process.env.INTLAYER_NODE_TYPE_MARKDOWN = 'false';
  process.env.INTLAYER_NODE_TYPE_HTML = 'false';
});

const mockConfig = vi.hoisted(() => ({
  editor: { enabled: false },
  analytics: { enabled: false },
  internationalization: { defaultLocale: 'en', locales: ['en', 'fr'] },
  routing: { mode: 'prefix-no-default', storage: [] },
}));

vi.mock('@intlayer/config/built', () => ({
  ...mockConfig,
  default: mockConfig,
}));

vi.mock('../editor', () => ({
  ContentSelector: ({ children }: { children: unknown }) => children,
}));

import { IntlayerClientContext } from '../client/IntlayerProvider';
import { useDictionary } from './useDictionary';

type Scope = typeof globalThis & { [key: string]: unknown };

const dictionary = {
  key: 'about',
  content: {
    title: {
      nodeType: 'translation',
      translation: { en: 'About', fr: 'À propos' },
    },
  },
} as unknown as Dictionary;

const Title: FC<{ locale?: 'en' | 'fr' }> = ({ locale }) => {
  const content = useDictionary(dictionary, locale as never) as unknown as {
    title: { value: string };
  };

  return <h1>{String(content.title)}</h1>;
};

const renderPage = (contextLocale: 'en' | 'fr', locale?: 'en' | 'fr') =>
  renderToString(
    <html lang={contextLocale}>
      <head />
      <body>
        <IntlayerClientContext.Provider
          value={{ locale: contextLocale } as never}
        >
          <Title locale={locale} />
          <Title locale={locale} />
        </IntlayerClientContext.Provider>
      </body>
    </html>
  );

describe('useDictionary (server render)', () => {
  afterEach(() => {
    Reflect.deleteProperty(globalThis, CLIENT_DICTIONARY_CHUNKS_GLOBAL);
  });

  it('announces the chunks of the rendered locale once', () => {
    (globalThis as Scope)[CLIENT_DICTIONARY_CHUNKS_GLOBAL] = {
      about: {
        en: ['/assets/about-en.js', '/assets/runtime.js'],
        fr: ['/assets/about-fr.js', '/assets/runtime.js'],
      },
    };

    const html = renderPage('fr');

    expect(html).toContain('À propos');
    expect(html.match(/<link rel="modulepreload" href="[^"]*"\/>/g)).toEqual([
      '<link rel="modulepreload" href="/assets/about-fr.js"/>',
      '<link rel="modulepreload" href="/assets/runtime.js"/>',
    ]);
    expect(html.indexOf('modulepreload')).toBeLessThan(html.indexOf('<body'));
  });

  it('follows a locale passed to the call', () => {
    (globalThis as Scope)[CLIENT_DICTIONARY_CHUNKS_GLOBAL] = {
      about: { en: ['/assets/about-en.js'], fr: ['/assets/about-fr.js'] },
    };

    expect(renderPage('fr', 'en')).toContain(
      '<link rel="modulepreload" href="/assets/about-en.js"/>'
    );
  });

  it('renders like the client hook when no chunk is registered', () => {
    const html = renderPage('en');

    expect(html).toContain('About');
    expect(html).not.toContain('modulepreload');
  });
});
