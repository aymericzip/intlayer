// @vitest-environment node
import { beforeAll, describe, expect, it, vi } from 'bun:test';
import { Injector, signal } from '@angular/core';
import { loadCatalogDictionaries } from '@intlayer/engine/catalog';
import * as upstream from '@ngx-translate/core';
import { buildMessageFileDictionaries } from '@utils/compat-api-parity/messageFiles';

/**
 * End to end: the `src/i18n/{locale}/{key}.json` of ngx-translate, read by a content
 * rule, then rendered by the adapter as ngx-translate renders the same files.
 */

const registry = vi.hoisted(() => ({
  dictionaries: {} as Record<string, unknown>,
}));

vi.mock('@intlayer/config/built', () => {
  const configuration = {
    editor: { enabled: false },
    internationalization: { defaultLocale: 'en', locales: ['en', 'fr'] },
    log: { mode: 'disabled' },
    system: {},
  };

  return { ...configuration, default: configuration };
});

vi.mock('@intlayer/entry', () => ({
  getDictionaries: () => registry.dictionaries,
}));

vi.mock('angular-intlayer', () => {
  const locale = signal('en');

  return {
    createIntlayerClient: () => ({
      locale: locale.asReadonly(),
      setLocale: (value: string) => locale.set(value),
    }),
  };
});

const compat = await import('./index');

const MESSAGES = {
  en: {
    title: 'Hello {{ name }}',
    compact: 'Hello {{name}}',
    nav: { about: 'About' },
    braces: 'Use {braces} freely',
  },
  fr: {
    title: 'Bonjour {{ name }}',
    compact: 'Bonjour {{name}}',
    nav: { about: 'À propos' },
    braces: 'Les {accolades} sont libres',
  },
};

const CASES: [key: string, parameters: Record<string, string>][] = [
  ['home.title', { name: 'Ada' }],
  ['home.compact', { name: 'Ada' }],
  ['home.nav.about', {}],
  ['home.nav', {}],
  ['home.braces', {}],
  ['home.missing', {}],
];

const createService = ({
  provideTranslateService,
  TranslateService,
}: typeof upstream): upstream.TranslateService =>
  Injector.create({
    providers: provideTranslateService({ fallbackLang: 'en' }) as never,
  }).get(TranslateService);

beforeAll(async () => {
  registry.dictionaries = await buildMessageFileDictionaries({
    files: {
      'src/i18n/en/home.json': MESSAGES.en,
      'src/i18n/fr/home.json': MESSAGES.fr,
    },
    rule: {
      format: 'i18next',
      content: ({ key, locale }) => `./src/i18n/${locale}/${key}.json`,
    },
    locales: ['en', 'fr'],
    loadCatalogDictionaries,
  });
});

describe('ngx-translate message files', () => {
  describe.each(['en', 'fr'] as const)('in %s', (locale) => {
    it.each(CASES)(
      'renders %s with %j like ngx-translate',
      (key, parameters) => {
        const upstreamService = createService(upstream);
        upstreamService.setTranslation('en', { home: MESSAGES.en });
        upstreamService.setTranslation('fr', { home: MESSAGES.fr });
        upstreamService.use(locale);
        const compatService = createService(compat as never);
        compatService.use(locale);

        expect(compatService.instant(key, parameters)).toEqual(
          upstreamService.instant(key, parameters)
        );
      }
    );
  });
});
