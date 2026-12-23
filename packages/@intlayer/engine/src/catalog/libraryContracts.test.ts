import { describe, expect, it, vi } from 'bun:test';
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { findUnsupportedContent } from '@intlayer/core/messageFormat';
import {
  cond,
  enu,
  gender,
  html,
  insert,
  md,
  nest,
  plural,
  select,
} from '@intlayer/core/transpiler';
import type { DictionaryFormat } from '@intlayer/types/dictionary';
import {
  getMessageDialect,
  type MessageDialect,
  toIntlayerContent,
  toMessages,
} from './messageSyntax';

/**
 * Contracts of the library formats (EX-CTR, EX-LIB-1): what Intlayer writes
 * is read by the real library, without Intlayer, or refused with an error.
 *
 * The libraries are the ones of the compat adapters (EX-LIB-2).
 */

const COMPAT_DIRECTORY = join(__dirname, '../../../../../compat');

const loadLibrary = <Library>(name: string, adapter: string): Library =>
  createRequire(join(COMPAT_DIRECTORY, adapter, 'package.json'))(name);

const isInstalled = existsSync(join(COMPAT_DIRECTORY, 'use-intl/node_modules'));

type Values = Record<string, unknown>;

/**
 * The part of each library the contracts use. Their own types resolve from the
 * compat adapters only, which this package does not depend on.
 */
type IntlOptions = {
  locale: string;
  messages: Record<string, string>;
  onError: (error: Error) => void;
};
type UseIntlLibrary = {
  createTranslator: (options: IntlOptions) => {
    (key: string, values: Values): string;
    rich: (key: string, values: Values) => unknown;
  };
};
type ReactIntlLibrary = {
  createIntl: (options: IntlOptions) => {
    formatMessage: (descriptor: { id: string }, values: Values) => unknown;
  };
};
type VueI18nLibrary = {
  createI18n: (options: Record<string, unknown>) => {
    global: { t: (key: string, values: Values, count: number) => string };
  };
};
type I18nextLibrary = {
  createInstance: () => {
    init: (options: Record<string, unknown>) => Promise<unknown>;
    t: (key: string, values: Values) => string;
  };
};

type Render = (messages: unknown, values: Values) => Promise<unknown>;
type LibrarySyntax = 'icu' | 'vue-i18n' | 'i18next';

/** Format of the content rule each library is configured with. */
const LIBRARY_FORMATS: Record<string, string> = {
  'use-intl': 'next-intl',
  'react-intl': 'react-intl',
  lingui: 'lingui',
  'vue-i18n': 'vue-i18n',
  i18next: 'i18next',
};

const getDialect = (library: string, syntax: LibrarySyntax): MessageDialect =>
  getMessageDialect(
    { rule: { format: LIBRARY_FORMATS[library] } } as never,
    syntax
  );

/** Renders the message `m` with each library reading a syntax. */
const getRenderers = (): Record<
  Exclude<DictionaryFormat, 'intlayer' | 'po'>,
  Record<string, Render>
> => {
  const { createTranslator } = loadLibrary<UseIntlLibrary>(
    'use-intl/core',
    'use-intl'
  );
  const { createIntl } = loadLibrary<ReactIntlLibrary>(
    'react-intl',
    'react-intl'
  );
  const { createI18n } = loadLibrary<VueI18nLibrary>('vue-i18n', 'vue-i18n');
  const i18next = loadLibrary<I18nextLibrary>('i18next', 'i18next');
  const linguiRequire = createRequire(
    createRequire(join(COMPAT_DIRECTORY, 'lingui/package.json')).resolve(
      '@lingui/core'
    )
  );
  const { setupI18n } = linguiRequire('@lingui/core');
  const { compileMessage } = createRequire(
    join(dirname(linguiRequire.resolve('@lingui/core')), '../..')
  )('@lingui/message-utils/compileMessage');

  const fail = (error: Error) => {
    throw error;
  };

  return {
    icu: {
      'use-intl': async (messages, values) => {
        const translate = createTranslator({
          locale: 'en',
          messages: messages as Record<string, string>,
          onError: fail,
        });

        return /<\w/.test(JSON.stringify(messages))
          ? translate.rich('m', values)
          : translate('m', values);
      },
      'react-intl': async (messages, values) =>
        createIntl({
          locale: 'en',
          messages: messages as Record<string, string>,
          onError: fail,
        }).formatMessage({ id: 'm' }, values),
      lingui: async (messages, values) => {
        const i18n = setupI18n();
        i18n.setMessagesCompiler(compileMessage);
        i18n.loadAndActivate({ locale: 'en', messages });

        return i18n._('m', values);
      },
    },
    'vue-i18n': {
      'vue-i18n': async (messages, values) => {
        const { global } = createI18n({
          legacy: false,
          locale: 'en',
          missingWarn: false,
          fallbackWarn: false,
          messages: { en: messages },
        });

        // The caller gives the number choosing the case
        return global.t('m', values, values.count as number);
      },
    },
    i18next: {
      i18next: async (messages, values) => {
        const instance = i18next.createInstance();
        await instance.init({
          lng: 'en',
          showSupportNotice: false,
          resources: {
            en: { translation: messages, other: { title: 'Nested' } },
          },
          interpolation: { escapeValue: false },
        });

        return instance.t('m', values);
      },
    },
  };
};

const VALUES: Values = {
  name: 'Ada',
  count: 2,
  total: 1,
  gender: 'male',
  status: 'draft',
  strong: (children: unknown) => `[${children}]`,
};

const ERROR = Symbol('error');
type Expected = string | typeof ERROR;

type ContractCase = {
  content: unknown;
  /** Rendered text, by syntax. */
  expected: Partial<Record<LibrarySyntax, Expected>>;
  /** Rendered text where a library differs from the others of its syntax. */
  expectedByLibrary?: Record<string, Expected>;
  /** Values of the case, added to `VALUES`. */
  values?: Values;
};

const everywhere = (expected: Expected): Record<LibrarySyntax, Expected> => ({
  icu: expected,
  'vue-i18n': expected,
  i18next: expected,
});

const CASES: Record<string, ContractCase> = {
  text: { content: 'Hello', expected: everywhere('Hello') },
  apostrophe: { content: "It's l'ami", expected: everywhere("It's l'ami") },
  braces: {
    content: 'Press {Ctrl} now',
    expected: everywhere('Press {Ctrl} now'),
  },
  'quoted brace': { content: "l'{x}", expected: everywhere("l'{x}") },
  'tag-like text': {
    content: 'Use <b> here',
    expected: everywhere('Use <b> here'),
  },
  'quoted tag': {
    content: "Use '<b>' here",
    expected: everywhere("Use '<b>' here"),
  },
  'at sign': {
    content: 'me@intlayer.org',
    expected: everywhere('me@intlayer.org'),
  },
  pipe: { content: 'a | b', expected: everywhere('a | b') },
  hash: { content: 'Issue #12', expected: everywhere('Issue #12') },
  insertion: { content: insert('Hi {{name}}'), expected: everywhere('Hi Ada') },
  'insertion and literals': {
    content: insert('Hi {{name}} {x} | @x'),
    expected: everywhere('Hi Ada {x} | @x'),
  },
  html: {
    content: html('Hi <strong>{{name}}</strong>'),
    expected: {
      icu: 'Hi [Ada]',
      'vue-i18n': 'Hi <strong>Ada</strong>',
      i18next: 'Hi <strong>Ada</strong>',
    },
    // Lingui leaves the tags to `<Trans>`
    expectedByLibrary: { lingui: 'Hi <strong>Ada</strong>' },
  },
  'html with attributes': {
    content: html('Hi <a href="/x">you</a>'),
    expected: {
      icu: ERROR,
      'vue-i18n': 'Hi <a href="/x">you</a>',
      i18next: 'Hi <a href="/x">you</a>',
    },
    expectedByLibrary: { lingui: 'Hi <a href="/x">you</a>' },
  },
  markdown: {
    content: md('# Title [a](http://b) {d}'),
    expected: everywhere('# Title [a](http://b) {d}'),
  },
  plural: {
    content: plural({ one: '{{count}} item', other: '{{count}} items' }),
    expected: everywhere('2 items'),
  },
  'plural with a hash': {
    content: plural({ one: '#{{count}} item', other: '#{{count}} items' }),
    expected: everywhere('#2 items'),
    expectedByLibrary: { lingui: ERROR },
  },
  'plural on another variable': {
    content: plural(
      { one: '{{total}} item', other: '{{total}} items' },
      { variable: 'total' }
    ),
    // vue-i18n: the caller gives the number, `count` here
    expected: { icu: '1 item', 'vue-i18n': '1 items', i18next: ERROR },
  },
  'plural without other': {
    content: plural({ one: 'item' } as never),
    expected: everywhere(ERROR),
  },
  'enumeration of exact numbers': {
    content: enu({ '0': 'none', '1': 'one', fallback: '{{count}} some' }),
    expected: { icu: '2 some', 'vue-i18n': '2 some', i18next: ERROR },
  },
  'enumeration with ranges': {
    content: enu({ '<=3': 'few', fallback: 'lot' }),
    expected: everywhere(ERROR),
  },
  condition: {
    content: cond({ true: 'Yes', false: 'No', fallback: 'Maybe' }),
    expected: everywhere(ERROR),
  },
  gender: {
    content: gender({ male: 'He', female: 'She', fallback: 'They' }),
    values: { context: 'male' },
    expected: { icu: 'He', 'vue-i18n': ERROR, i18next: 'He' },
  },
  select: {
    content: select({ draft: 'Draft', fallback: 'Other' }, 'status'),
    values: { context: 'draft' },
    expected: { icu: 'Draft', 'vue-i18n': ERROR, i18next: 'Draft' },
  },
  nesting: {
    content: nest('other', 'title'),
    expected: { icu: ERROR, 'vue-i18n': ERROR, i18next: 'Nested' },
  },
  'nesting of a whole dictionary': {
    content: nest('other'),
    expected: everywhere(ERROR),
  },
  'text around a plural': {
    content: [
      'You have ',
      plural({ one: '{{count}} item', other: '{{count}} items' }),
      ' left',
    ],
    expected: {
      icu: 'You have 2 items left',
      'vue-i18n': ERROR,
      i18next: ERROR,
    },
  },
  number: {
    content: 3,
    expected: { icu: ERROR, 'vue-i18n': ERROR, i18next: '3' },
  },
};

const LIBRARIES: Record<LibrarySyntax, string[]> = {
  icu: ['use-intl', 'react-intl', 'lingui'],
  'vue-i18n': ['vue-i18n'],
  i18next: ['i18next'],
};

const getLibraries = (syntax: LibrarySyntax) =>
  Object.fromEntries(LIBRARIES[syntax].map((library) => [library, true]));

describe.skipIf(!isInstalled)('library contracts', () => {
  const renderers = isInstalled ? getRenderers() : undefined;

  for (const [
    caseName,
    { content, expected, expectedByLibrary, values },
  ] of Object.entries(CASES)) {
    for (const [syntax, syntaxExpectedText] of Object.entries(expected) as [
      LibrarySyntax,
      Expected,
    ][]) {
      for (const library of Object.keys(getLibraries(syntax))) {
        const expectedText = expectedByLibrary?.[library] ?? syntaxExpectedText;

        it(`${caseName} with ${library}`, async () => {
          const dialect = getDialect(library, syntax);
          const unsupportedContent = findUnsupportedContent(
            { m: content },
            syntax,
            dialect
          );

          if (expectedText === ERROR) {
            expect(unsupportedContent).not.toEqual([]);
            return;
          }

          expect(unsupportedContent).toEqual([]);

          const messages = toMessages({ m: content }, syntax, dialect);

          // EX-CTR-2: read and written back unchanged
          expect(
            toMessages(toIntlayerContent(messages, syntax), syntax, dialect)
          ).toEqual(messages);
          // EX-CTR-3: no trace of Intlayer
          expect(JSON.stringify(messages)).not.toMatch(/nodeType|__intlayer/);

          vi.spyOn(console, 'warn').mockImplementation(() => {});

          const rendered = await renderers![syntax][library]!(messages, {
            ...VALUES,
            ...values,
          });

          expect(String(rendered)).toBe(expectedText);
        });
      }
    }
  }
});
