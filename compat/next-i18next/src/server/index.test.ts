// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import type { i18n as I18nInstance } from 'i18next';

const request = vi.hoisted(() => ({
  headers: new Map<string, string>(),
  cookies: new Map<string, string>(),
  rootParams: {} as Record<string, string | undefined>,
  // Whether the build reads root params: `withNextI18n` on Next.js 16
  hasRootParams: true,
  // What next-intlayer's getLocale() resolves (header, cookie, default)
  intlayerLocale: 'en',
}));

const fixedTCalls = vi.hoisted(
  () => [] as [string, string | undefined, string | undefined][]
);

vi.mock('next/headers', () => ({
  headers: async () => ({
    get: (name: string) => request.headers.get(name) ?? null,
  }),
  cookies: async () => ({
    get: (name: string) => {
      const value = request.cookies.get(name);
      return value === undefined ? undefined : { name, value };
    },
  }),
}));

vi.mock('next/root-params', () => ({
  lng: async () => request.rootParams.lng,
  locale: async () => request.rootParams.locale,
}));

// Stands for the alias `withNextI18n` sets: the next/root-params reader where
// Next.js supports it, the default reader (no root params) elsewhere.
vi.mock('@intlayer/next-i18next/server/root-param', async () => {
  const nextReader = await import('./readNextRootParam');
  const defaultReader = await import('./readRootParam');

  return {
    readRootParam: (paramName: string) =>
      (request.hasRootParams ? nextReader : defaultReader).readRootParam(
        paramName
      ),
  };
});

vi.mock('next-intlayer/server', () => ({
  getLocale: async () => request.intlayerLocale,
}));

vi.mock('@intlayer/config/built', () => ({ log: { mode: 'disabled' } }));

// The compat instance needs compiled dictionaries; `getT` only has to hand it
// the language, namespace and key prefix.
vi.mock('@intlayer/i18next', () => ({
  createInstance: (options: Record<string, unknown>) => ({
    options,
    store: { data: {} },
    init: async () => undefined,
    getFixedT: (language: string, namespace?: string, keyPrefix?: string) => {
      fixedTCalls.push([language, namespace, keyPrefix]);
      return (key: string) =>
        `${language}:${namespace}:${keyPrefix ?? ''}${key}`;
    },
  }),
}));

const loadServer = async () => import('./index');

beforeEach(() => {
  vi.resetModules();
  Reflect.deleteProperty(globalThis, Symbol.for('next-i18next.server'));
  request.headers.clear();
  request.cookies.clear();
  request.rootParams = {};
  request.hasRootParams = true;
  request.intlayerLocale = 'en';
  fixedTCalls.length = 0;
});

afterEach(() => {
  Reflect.deleteProperty(globalThis, Symbol.for('next-i18next.server'));
});

const CONFIG = { supportedLngs: ['en', 'de', 'fr'], fallbackLng: 'en' };

describe('getT', () => {
  it('requires initServerI18next first', async () => {
    const { getT } = await loadServer();
    await expect(getT()).rejects.toThrow('server i18n is not initialized');
  });

  it('returns the server API from initServerI18next', async () => {
    const { initServerI18next, getT, getResources, generateI18nStaticParams } =
      await loadServer();

    expect(initServerI18next(CONFIG)).toEqual({
      getT,
      getResources,
      generateI18nStaticParams,
    });
  });

  it('detects the language from the root param, then header, then cookie', async () => {
    const { initServerI18next, getT } = await loadServer();
    initServerI18next(CONFIG);

    expect((await getT()).lng).toBe('en');

    request.cookies.set('i18next', 'FR');
    expect((await getT()).lng).toBe('fr');

    request.headers.set('x-i18next-current-language', 'de');
    expect((await getT()).lng).toBe('de');

    request.rootParams.lng = 'fr';
    expect((await getT()).lng).toBe('fr');

    expect((await getT(undefined, { lng: 'en' })).lng).toBe('en');
  });

  it('reads no root param where Next.js has none (14, 15 without the flag)', async () => {
    const { initServerI18next, getT } = await loadServer();
    initServerI18next(CONFIG);
    request.hasRootParams = false;
    request.rootParams.lng = 'fr';

    expect((await getT()).lng).toBe('en');
    expect((await getT(undefined, { lng: 'de' })).lng).toBe('de');
  });

  it('falls back to the locale next-intlayer resolves, then fallbackLng', async () => {
    const { initServerI18next, getT } = await loadServer();
    initServerI18next(CONFIG);
    request.hasRootParams = false;

    request.intlayerLocale = 'de';
    expect((await getT()).lng).toBe('de');

    request.intlayerLocale = 'es';
    expect((await getT()).lng).toBe('en');

    request.cookies.set('i18next', 'fr');
    expect((await getT()).lng).toBe('fr');
  });

  it('ignores an unsupported cookie language', async () => {
    const { initServerI18next, getT } = await loadServer();
    initServerI18next(CONFIG);
    request.cookies.set('i18next', 'ja');

    expect((await getT()).lng).toBe('en');
  });

  it('returns a t() fixed to the language, namespace and key prefix', async () => {
    const { initServerI18next, getT } = await loadServer();
    initServerI18next({ ...CONFIG, defaultNS: 'common' });

    const home = await getT('home', { lng: 'de', keyPrefix: 'hero.' });
    const fallback = await getT(['footer', 'common'], { lng: 'fr' });
    const defaultNamespace = await getT(undefined, { lng: 'en' });

    expect(home.t('title' as never)).toBe('de:home:hero.title');
    expect(fallback.t('links' as never)).toBe('fr:footer:links');
    expect(defaultNamespace.t('hello' as never)).toBe('en:common:hello');
    expect((home.i18n as I18nInstance).options).toMatchObject({
      defaultNS: 'common',
      fallbackNS: 'common',
      lng: 'en',
      interpolation: { escapeValue: false },
    });
  });

  it('keeps the shared instance when the config is replaced', async () => {
    const { initServerI18next, getT } = await loadServer();
    initServerI18next(CONFIG);
    const first = await getT(undefined, { lng: 'en' });

    initServerI18next({ ...CONFIG, cookieName: 'lang' });
    request.cookies.set('lang', 'de');
    const second = await getT();

    expect(second.i18n).toBe(first.i18n);
    expect(second.lng).toBe('de');
  });
});

describe('createServerI18next', () => {
  it('binds getT and generateI18nStaticParams to its own config', async () => {
    const { createServerI18next } = await loadServer();
    const server = createServerI18next({
      ...CONFIG,
      localeParamName: 'locale',
    });
    request.rootParams.locale = 'de';

    expect((await server.getT()).lng).toBe('de');
    expect(server.generateI18nStaticParams<'locale'>()).toEqual([
      { locale: 'en' },
      { locale: 'de' },
      { locale: 'fr' },
    ]);
  });
});

describe('generateI18nStaticParams', () => {
  it('lists every supported language under localeParamName', async () => {
    const { initServerI18next, generateI18nStaticParams } = await loadServer();
    initServerI18next(CONFIG);

    expect(generateI18nStaticParams()).toEqual([
      { lng: 'en' },
      { lng: 'de' },
      { lng: 'fr' },
    ]);
  });
});

describe('getResources', () => {
  it('filters the instance store by namespace and language', async () => {
    const { getResources } = await loadServer();
    const i18n = {
      store: {
        data: {
          en: { common: { a: '1' }, home: { b: '2' } },
          de: { common: { a: 'eins' } },
        },
      },
    } as unknown as I18nInstance;

    expect(getResources(i18n)).toEqual({
      en: { common: { a: '1' }, home: { b: '2' } },
      de: { common: { a: 'eins' } },
    });
    expect(getResources(i18n, ['common'], ['de'])).toEqual({
      de: { common: { a: 'eins' } },
    });
  });

  it('returns no resources for an empty store', async () => {
    const { getResources } = await loadServer();
    expect(getResources({} as I18nInstance)).toEqual({});
  });
});
