// @vitest-environment node
import { beforeAll, describe, expect, it, vi } from 'bun:test';
import { loadCatalogDictionaries } from '@intlayer/engine/catalog';
import type { Dictionary } from '@intlayer/types/dictionary';
import { buildMessageFileDictionaries } from '@utils/compat-api-parity/messageFiles';
import { useState } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import * as upstream from 'use-intl';

/**
 * Runs the same calls on use-intl and on the adapter, over the same messages,
 * and compares their results.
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

const compat = await import('./index');

const MESSAGES = {
  home: {
    title: 'Hi {name}',
    rich: 'Hi <b>{name}</b>, bye',
    group: { label: 'Label' },
    list: ['a', 'b'],
  },
};

beforeAll(async () => {
  registry.dictionaries = await buildMessageFileDictionaries({
    files: { 'messages/en.json': MESSAGES },
    rule: { format: 'next-intl' },
    locales: ['en', 'fr'],
    loadCatalogDictionaries,
  });
});

type Translator = {
  (key: string, values?: object): string;
  rich: (key: string, values?: object) => React.ReactNode;
};

const createTranslator = (library: object): Translator =>
  (
    library as { createTranslator: (options: object) => Translator }
  ).createTranslator({
    locale: 'en',
    messages: MESSAGES,
    namespace: 'home',
    onError: () => {},
  });

describe('translator parity', () => {
  it.each<[label: string, values: object]>([
    ['an element as value', { name: <u>Ada</u> }],
    ['a value looking like a tag', { name: '<b>x</b>' }],
  ])('renders t.rich() with %s like use-intl', (_label, values) => {
    for (const key of ['title', 'rich']) {
      const [expected, received] = [upstream, compat].map((library) =>
        renderToStaticMarkup(
          <p>
            {createTranslator(library).rich(key, {
              ...values,
              b: (chunks: React.ReactNode) => <b>{chunks}</b>,
            })}
          </p>
        )
      );

      expect(received).toBe(expected as string);
    }
  });

  it.each(['group', 'list', 'absent'])('shows the key of %s', (key) => {
    expect(createTranslator(compat)(key)).toBe(createTranslator(upstream)(key));
  });

  it('keeps the translator of useDictionary() between renders', () => {
    const translators = new Set<unknown>();
    const Component = () => {
      const [renderCount, setRenderCount] = useState(0);
      translators.add(
        compat.useDictionary(registry.dictionaries.home as Dictionary)
      );
      // Renders again at once, as an update does
      if (renderCount < 2) setRenderCount(renderCount + 1);
      return null;
    };

    renderToStaticMarkup(
      <compat.IntlProvider locale="en">
        <Component />
      </compat.IntlProvider>
    );

    expect(translators.size).toBe(1);
  });
});

describe('formatter parity', () => {
  const NOW = new Date(Date.UTC(2026, 0, 15, 3));
  const HOUR = 3_600_000;

  type Formatter = ReturnType<typeof upstream.createFormatter>;

  it.each<[label: string, format: (formatter: Formatter) => unknown]>([
    ['the default time zone', ({ dateTime }) => dateTime(NOW)],
    ['a named date format', ({ dateTime }) => dateTime(NOW, 'short' as never)],
    [
      'a named number format',
      ({ number }) => number(1.23456, 'precise' as never),
    ],
    [
      'overrides of a named format',
      ({ number }) =>
        number(1.23456, 'precise' as never, { maximumFractionDigits: 1 }),
    ],
    [
      'a date range',
      ({ dateTimeRange }) => dateTimeRange(NOW, NOW.getTime() + 72 * HOUR),
    ],
    [
      'the default now',
      ({ relativeTime }) => relativeTime(NOW.getTime() - 48 * HOUR),
    ],
    ...[0, 0.01, 0.5, 5, 24, 200, 24 * 32, 24 * 400].map(
      (hours): [string, (formatter: Formatter) => unknown] => [
        `a date ${hours} hours ago`,
        ({ relativeTime }) => relativeTime(NOW.getTime() - hours * HOUR, NOW),
      ]
    ),
    [
      'quarters',
      ({ relativeTime }) =>
        relativeTime(NOW.getTime() - 24 * 200 * HOUR, {
          now: NOW,
          unit: 'quarter',
        }),
    ],
    [
      'a list of elements',
      ({ list }) =>
        renderToStaticMarkup(<p>{list(['a', <b key="b">x</b>])}</p>),
    ],
  ])('formats %s like use-intl', (_label, format) => {
    const settings = {
      locale: 'en',
      timeZone: 'America/New_York',
      now: NOW,
      formats: {
        dateTime: { short: { day: 'numeric', month: 'short' } },
        number: { precise: { maximumFractionDigits: 4 } },
      },
    } as const;

    expect(format(compat.createFormatter(settings))).toEqual(
      format(upstream.createFormatter(settings))
    );
  });
});
