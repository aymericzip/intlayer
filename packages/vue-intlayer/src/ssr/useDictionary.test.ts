import { afterEach, describe, expect, it, vi } from 'bun:test';
import { CLIENT_DICTIONARY_CHUNKS_GLOBAL } from '@intlayer/config/defaultValues';
import { createSSRApp, defineComponent, h, ref } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { INTLAYER_SYMBOL } from '../client/installIntlayer';
import { useDictionary } from './useDictionary';

vi.mock('../getDictionary', () => ({
  getDictionary: vi.fn(() => ({ title: 'About' })),
}));

type Scope = typeof globalThis & { [key: string]: unknown };
type HeadInput = { link: { rel: string; href: string; tagPosition: string }[] };

const Reader = defineComponent({
  props: { locale: { type: String, default: undefined } },
  setup: (props) => {
    useDictionary({ key: 'about' } as never, props.locale as never);
    return () => h('p', 'about');
  },
});

/** Renders two readers of `about`, with Nuxt's SSR context shape. */
const renderPage = async (
  contextLocale: string,
  runtimeConfig?: { app: { baseURL?: string; cdnURL?: string } },
  locale?: string
) => {
  const pushed: HeadInput[] = [];
  const app = createSSRApp({
    render: () => [h(Reader, { locale }), h(Reader, { locale })],
  });
  app.provide(INTLAYER_SYMBOL, { locale: ref(contextLocale) });

  await renderToString(app, {
    head: { push: (input: HeadInput) => pushed.push(input) },
    runtimeConfig,
  });

  return pushed.flatMap(({ link }) => link);
};

describe('useDictionary (server render)', () => {
  afterEach(() => {
    Reflect.deleteProperty(globalThis, CLIENT_DICTIONARY_CHUNKS_GLOBAL);
  });

  it('pushes the chunks of the rendered locale to the head once', async () => {
    (globalThis as Scope)[CLIENT_DICTIONARY_CHUNKS_GLOBAL] = {
      about: { en: ['_nuxt/en.js'], fr: ['_nuxt/fr.js', '_nuxt/runtime.js'] },
    };

    expect(await renderPage('fr')).toEqual([
      { rel: 'modulepreload', href: '/_nuxt/fr.js', tagPosition: 'bodyClose' },
      {
        rel: 'modulepreload',
        href: '/_nuxt/runtime.js',
        tagPosition: 'bodyClose',
      },
    ]);
  });

  it('prefixes relative file names with the CDN, then the base URL', async () => {
    (globalThis as Scope)[CLIENT_DICTIONARY_CHUNKS_GLOBAL] = {
      about: { en: ['_nuxt/en.js'] },
    };

    expect(
      (await renderPage('en', { app: { baseURL: '/docs/' } }))[0]?.href
    ).toBe('/docs/_nuxt/en.js');
    expect(
      (
        await renderPage('en', {
          app: { baseURL: '/docs/', cdnURL: 'https://cdn.example.com' },
        })
      )[0]?.href
    ).toBe('https://cdn.example.com/_nuxt/en.js');
  });

  it('follows a locale passed to the call', async () => {
    (globalThis as Scope)[CLIENT_DICTIONARY_CHUNKS_GLOBAL] = {
      about: { en: ['/en.js'], fr: ['/fr.js'] },
    };

    expect((await renderPage('fr', undefined, 'en'))[0]?.href).toBe('/en.js');
  });

  it('pushes nothing when no chunk is registered', async () => {
    expect(await renderPage('en')).toEqual([]);
  });
});
