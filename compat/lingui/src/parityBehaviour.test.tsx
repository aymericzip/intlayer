// @vitest-environment node
import { beforeAll, describe, expect, it, vi } from 'bun:test';
import { createRequire } from 'node:module';
import { loadCatalogDictionaries } from '@intlayer/engine/catalog';
import type { Dictionary } from '@intlayer/types/dictionary';
import { type I18n, setupI18n as setupUpstreamI18n } from '@lingui/core';
import {
  type I18nContext,
  I18nProvider as UpstreamI18nProvider,
  Trans as UpstreamTrans,
  type TransProps,
} from '@lingui/react';
import { buildMessageFileDictionaries } from '@utils/compat-api-parity/messageFiles';
import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

/**
 * Runs the same calls on Lingui and on the adapter, over the same catalog, and
 * compares their results.
 */

const registry = vi.hoisted(() => ({
  dictionaries: {} as Record<string, unknown>,
}));

vi.mock('@intlayer/config/built', () => {
  const configuration = {
    analytics: { enabled: false },
    build: {},
    editor: { enabled: false },
    internationalization: { defaultLocale: 'en', locales: ['en', 'fr'] },
    log: { mode: 'disabled' },
    routing: { mode: 'prefix-no-default', storage: {} },
    system: {},
  };

  return { ...configuration, default: configuration };
});

vi.mock('@intlayer/entry', () => ({
  getDictionaries: () => registry.dictionaries,
}));

const { I18nProvider, setupI18n, Trans, TransDictionary, useDictionary } =
  await import('./index');

const MESSAGES: Record<string, string> = {
  'home.title': 'Hi {name}',
  'home.rich': 'Hi <0>{name}</0>, bye<1/>',
};

/** Compiles the messages as `lingui compile` does. */
const linguiPath = createRequire(import.meta.url).resolve('@lingui/core');
const { compileMessage } = createRequire(linguiPath)(
  '@lingui/message-utils/compileMessage'
) as { compileMessage: Parameters<I18n['setMessagesCompiler']>[0] };

const createUpstream = (options: object = {}): I18n =>
  setupUpstreamI18n({
    locale: 'en',
    messages: { en: MESSAGES },
    ...options,
  } as Parameters<typeof setupUpstreamI18n>[0]).setMessagesCompiler(
    compileMessage
  );

const createCompat = (options: object = {}): I18n =>
  setupI18n({ locale: 'en', ...options });

beforeAll(async () => {
  registry.dictionaries = await buildMessageFileDictionaries({
    files: {
      'src/locales/en/messages.po': [
        'msgid ""\nmsgstr ""\n"Language: en\\n"\n',
        ...Object.entries(MESSAGES).map(
          ([id, message]) => `msgid "${id}"\nmsgstr "${message}"\n`
        ),
      ].join('\n'),
    },
    rule: { format: 'lingui', splitKeys: 'key-prefix' },
    locales: ['en', 'fr'],
    loadCatalogDictionaries,
  });
});

describe('Lingui behaviour parity', () => {
  it.each<[label: string, props: TransProps]>([
    ['an element as value', { id: 'home.title', values: { name: <b>Ada</b> } }],
    [
      'a list of elements as value',
      { id: 'home.title', values: { name: [<b key="ada">Ada</b>, '!'] } },
    ],
    [
      'a void element for a self-closing tag',
      {
        id: 'home.rich',
        values: { name: 'Ada' },
        components: { 0: <i />, 1: <br /> },
      },
    ],
    [
      'an element as value inside a tag',
      {
        id: 'home.rich',
        values: { name: <u>Ada</u> },
        components: { 0: <i />, 1: <hr /> },
      },
    ],
    [
      'the content of an element used by a self-closing tag',
      {
        id: 'home.rich',
        values: { name: 'Ada' },
        components: { 0: <i />, 1: <b>now</b> },
      },
    ],
  ])('renders <Trans> with %s', (_label, props) => {
    const upstream = renderToStaticMarkup(
      <UpstreamI18nProvider i18n={createUpstream()}>
        <UpstreamTrans {...props} />
      </UpstreamI18nProvider>
    );
    const dictionary = registry.dictionaries.home as Dictionary;

    for (const element of [
      <Trans key="registry" {...props} />,
      <TransDictionary key="bound" {...props} dictionary={dictionary} />,
    ]) {
      expect(
        renderToStaticMarkup(
          <I18nProvider i18n={createCompat()}>{element}</I18nProvider>
        )
      ).toBe(upstream);
    }
  });

  it.each<[label: string, options: object]>([
    ['a text', { missing: 'Missing!' }],
    ['a function', { missing: (locale: string, id: string) => locale + id }],
  ])('displays %s given as `missing`', (_label, options) => {
    const translate = (i18n: I18n) => [
      i18n._('home.absent', {}, { message: 'Default' }),
      i18n._('home.title', { name: 'Ada' }),
    ];

    expect(translate(createCompat(options))).toEqual(
      translate(createUpstream(options))
    );
  });

  it('emits `missing` for an id without message', () => {
    const collectMissing = (i18n: I18n): unknown[] => {
      const events: unknown[] = [];
      i18n.on('missing', (event) => events.push(event));
      i18n._('home.absent');
      i18n._('home.title', { name: 'Ada' });
      return events;
    };

    expect(collectMissing(createCompat())).toEqual(
      collectMissing(createUpstream())
    );
  });

  it('formats dates as Lingui by default', () => {
    const date = new Date(2026, 0, 15);

    expect(createCompat().date(date)).toBe(createUpstream().date(date));
  });
});

describe('useDictionary()', () => {
  /** The context of a component rewritten by the build, under `i18n`. */
  const readOptimizedContext = (i18n: I18n) => {
    const contexts: I18nContext[] = [];
    const Component = (): ReactNode => {
      const context = useDictionary(registry.dictionaries.home as Dictionary);
      contexts.push(context);
      return context._('home.title');
    };
    const html = renderToStaticMarkup(
      <I18nProvider i18n={i18n}>
        <Component />
      </I18nProvider>
    );

    return { html, context: contexts[0] as I18nContext };
  };

  it('acts on the instance of the provider', () => {
    const i18n = createCompat();
    const { context } = readOptimizedContext(i18n);
    const changedLocales: string[] = [];
    i18n.on('change', () => changedLocales.push(i18n.locale));

    context.i18n.activate('fr');

    expect(changedLocales).toEqual(['fr']);
    expect(context.i18n.locale).toBe('fr');
  });

  it('reads the variables of the provider', () => {
    const { html, context } = readOptimizedContext(
      createCompat({ variables: { name: 'Ada' } })
    );

    expect(html).toBe('Hi Ada');
    expect(context.i18n.t('home.title')).toBe('Hi Ada');
  });
});
