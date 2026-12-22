// @vitest-environment node
import { describe, expect, it, vi } from 'bun:test';
import {
  type Component,
  createSSRApp,
  h,
  ref,
  resolveComponent,
  resolveDirective,
  withDirectives,
} from 'vue';
import * as upstream from 'vue-i18n';
import { renderToString } from 'vue/server-renderer';

const locale = ref('en');

vi.mock('@intlayer/config/built', () => ({
  editor: { enabled: false },
  internationalization: { defaultLocale: 'en', locales: ['en', 'fr'] },
  log: { mode: 'disabled' },
  system: {},
}));

vi.mock('vue-intlayer', () => ({
  useLocale: () => ({
    locale,
    setLocale: (value: string) => {
      locale.value = value;
    },
    availableLocales: ['en', 'fr'],
  }),
  createIntlayerClient: () => ({
    locale,
    setLocale: (value: string) => {
      locale.value = value;
    },
  }),
  installIntlayer: () => undefined,
  INTLAYER_SYMBOL: Symbol.for('intlayer-test'),
}));

// No dictionary: both libraries read the same `messages`.
vi.mock('@intlayer/core/interpreter', () => ({
  getIntlayer: () => {
    throw new Error('not found');
  },
}));

const compat = await import('./index');

const messages = {
  en: {
    terms: 'I accept {terms} and {privacy}.',
    ranking: 'You are {0} of {1}',
    apples: 'no apples | one apple | {count} apples',
    welcome: 'Welcome {name}!',
    greeting: 'Hello!',
  },
  fr: {
    terms: "J'accepte {terms} et {privacy}.",
    ranking: 'Vous êtes {0} sur {1}',
    apples: 'aucune pomme | une pomme | {count} pommes',
    welcome: 'Bienvenue {name} !',
    greeting: 'Bonjour !',
  },
};

const numberFormats = {
  en: { currency: { style: 'currency', currency: 'EUR' } },
  fr: { currency: { style: 'currency', currency: 'EUR' } },
} as const;

const datetimeFormats = {
  en: {
    short: { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' },
  },
  fr: {
    short: { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' },
  },
} as const;

type Library = typeof upstream | typeof compat;

const createInstance = (library: Library, options: object = {}) =>
  library.createI18n({
    legacy: false,
    locale: 'en',
    fallbackLocale: 'en',
    messages,
    numberFormats,
    datetimeFormats,
    missingWarn: false,
    fallbackWarn: false,
    ...options,
  } as never);

/** Renders a render function inside an app using `library`. */
const render = async (
  library: Library,
  renderContent: () => ReturnType<typeof h>
): Promise<string> => {
  const app = createSSRApp({ render: renderContent });
  app.use(createInstance(library) as never);
  return renderToString(app);
};

/** Renders the same content with both libraries. */
const renderBoth = async (renderContent: () => ReturnType<typeof h>) => ({
  compat: await render(compat, renderContent),
  upstream: await render(upstream, renderContent),
});

const component = (name: string) => resolveComponent(name) as Component;

describe('vue-i18n components', () => {
  it.each<[string, () => ReturnType<typeof h>]>([
    [
      'i18n-t with named slots',
      () =>
        h(
          component('i18n-t'),
          { keypath: 'terms', tag: 'p' },
          {
            terms: () => h('a', { href: '/terms' }, 'Terms'),
            privacy: () => h('a', { href: '/privacy' }, 'Privacy'),
          }
        ),
    ],
    [
      'i18n-t with a default slot list',
      () =>
        h(
          component('I18nT'),
          { keypath: 'ranking' },
          {
            default: () => [h('b', '1'), h('b', '10')],
          }
        ),
    ],
    [
      'i18n-t with plural and locale',
      () =>
        h('div', [
          h(component('i18n-t'), { keypath: 'apples', plural: 1 }),
          h(component('i18n-t'), {
            keypath: 'apples',
            plural: '5',
            locale: 'fr',
          }),
        ]),
    ],
    [
      'i18n-n with a named format',
      () => h(component('i18n-n'), { value: 1234.5, format: 'currency' }),
    ],
    [
      'i18n-n with part slots',
      () =>
        h(
          component('I18nN'),
          { value: 1234.5, format: 'currency', tag: 'span' },
          {
            currency: ({ currency }: { currency: string }) =>
              h('sup', currency),
          }
        ),
    ],
    [
      'i18n-d with an inline format',
      () =>
        h(component('i18n-d'), {
          value: Date.UTC(2024, 0, 15),
          format: { key: 'short', month: 'long' },
        }),
    ],
    [
      'v-t',
      () =>
        withDirectives(h('span'), [
          [resolveDirective('t')!, { path: 'welcome', args: { name: 'Ann' } }],
        ]),
    ],
  ])('renders %s like upstream', async (_case, renderContent) => {
    const { compat: compatHtml, upstream: upstreamHtml } =
      await renderBoth(renderContent);
    expect(compatHtml).toBe(upstreamHtml);
  });

  it.each<[string, object]>([
    ['the local composer of the parent', {}],
    ['the global composer with scope global', { scope: 'global' }],
  ])('formats i18n-t with %s like upstream', async (_case, scopeProps) => {
    /** A component with local messages, rendering `<i18n-t>` below it. */
    const renderLocalScope = async (library: Library): Promise<string> => {
      const LocalScope = {
        setup: () => {
          library.useI18n({
            useScope: 'local',
            messages: { en: { greeting: 'Local {name}' } },
          });

          return () =>
            h(
              library.I18nT as Component,
              { keypath: 'greeting', tag: 'p', ...scopeProps },
              { name: () => h('b', 'Ada') }
            );
        },
      };

      return render(library, () => h(LocalScope));
    };

    expect(await renderLocalScope(compat)).toBe(
      await renderLocalScope(upstream)
    );
  });
});

describe('vue-i18n composer', () => {
  type Composer = {
    t: (key: string, ...args: unknown[]) => string;
    escapeParameter: boolean;
    setMissingHandler: (handler: unknown) => void;
    setPostTranslationHandler: (handler: unknown) => void;
    getDateTimeFormat: (locale: string) => unknown;
    setDateTimeFormat: (locale: string, format: object) => void;
    mergeDateTimeFormat: (locale: string, format: object) => void;
    getNumberFormat: (locale: string) => unknown;
    mergeNumberFormat: (locale: string, format: object) => void;
    d: (value: number, format: string) => string;
    n: (value: number, format: string) => string;
  };

  /** Runs the same scenario against both global composers. */
  const runBoth = <Result>(
    scenario: (composer: Composer) => Result,
    options: object = {}
  ) => ({
    compat: scenario(
      createInstance(compat, options).global as unknown as Composer
    ),
    upstream: scenario(
      createInstance(upstream, options).global as unknown as Composer
    ),
  });

  it.each<[string, (composer: Composer) => unknown, object?]>([
    [
      'per-call locale option',
      (c) => c.t('welcome', { name: 'Ann' }, { locale: 'fr' }),
    ],
    ['plural option', (c) => c.t('apples', {}, { plural: 0 })],
    ['default option', (c) => c.t('missing.key', {}, { default: 'Fallback' })],
    [
      'escapeParameter',
      (c) => c.t('welcome', { name: '<b>"Ann"</b>' }),
      { escapeParameter: true },
    ],
    [
      'per-call escapeParameter',
      (c) => c.t('welcome', { name: '<i>' }, { escapeParameter: true }),
    ],
    [
      'fallbackFormat',
      (c) => c.t('Hi {name}', { name: 'Bob' }),
      { fallbackFormat: true },
    ],
    [
      'missing handler',
      (c) => {
        c.setMissingHandler(
          (locale: string, key: string) => `[${locale}:${key}]`
        );
        return c.t('unknown');
      },
    ],
    [
      'post-translation handler',
      (c) => {
        c.setPostTranslationHandler((translated: string) =>
          translated.toUpperCase()
        );
        return c.t('greeting');
      },
    ],
    [
      'plural rules',
      (c) => c.t('apples', 3),
      { pluralRules: { en: (choice: number) => (choice > 2 ? 0 : 1) } },
    ],
    [
      'date and number format accessors',
      (c) => {
        c.mergeDateTimeFormat('en', {
          year: { year: 'numeric', timeZone: 'UTC' },
        });
        c.mergeNumberFormat('en', { percent: { style: 'percent' } });
        return [
          c.getDateTimeFormat('en'),
          c.d(Date.UTC(2024, 5, 1), 'year'),
          c.n(0.25, 'percent'),
          c.getNumberFormat('en'),
        ];
      },
    ],
  ])('handles %s like upstream', (_case, scenario, options = {}) => {
    const { compat: compatResult, upstream: upstreamResult } = runBoth(
      scenario,
      options
    );
    expect(compatResult).toEqual(upstreamResult);
  });

  it('exposes the option flags with upstream defaults', () => {
    const flags = [
      'escapeParameter',
      'fallbackFormat',
      'fallbackRoot',
      'fallbackWarn',
      'missingWarn',
      'warnHtmlMessage',
      'inheritLocale',
      'isGlobal',
    ];
    const pick = (composer: Record<string, unknown>) =>
      Object.fromEntries(flags.map((flag) => [flag, composer[flag]]));
    const library = (library: Library) =>
      pick(
        library.createI18n({ legacy: false, locale: 'en' } as never)
          .global as unknown as Record<string, unknown>
      );

    expect(library(compat)).toEqual(library(upstream));
  });
});
