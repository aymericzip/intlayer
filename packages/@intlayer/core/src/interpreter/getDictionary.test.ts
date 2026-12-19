import { afterEach, describe, expect, it, vi } from 'bun:test';
import type { Dictionary } from '@intlayer/types/dictionary';
import type { Plugins } from './getContent';
import { getDictionary } from './getDictionary';

vi.mock('@intlayer/config/built', () => {
  const config = {
    log: { mode: 'disabled' },
    internationalization: {
      defaultLocale: 'en',
      locales: ['en', 'fr'],
      requiredLocales: ['en'],
    },
  };
  return { ...config, default: config };
});

/** Registry `nest()` resolves from in unoptimized builds. */
const dictionaryRegistry = vi.hoisted(() => ({}) as Record<string, Dictionary>);

vi.mock('@intlayer/dictionaries-entry', () => ({
  getDictionaries: () => dictionaryRegistry,
}));

/** A fresh dictionary per test, so one test never reads another's memo. */
const createDictionary = (key: string): Dictionary =>
  ({
    key,
    content: {
      title: {
        nodeType: 'translation',
        translation: { en: 'Hello', fr: 'Bonjour' },
      },
    },
  }) as unknown as Dictionary;

/**
 * The build optimization rewrites `useIntlayer('key')` into
 * `useDictionary(dictionary)`, so the memo has to live on the dictionary
 * object: keying it on the dictionary key would never be reached by the
 * rewritten calls, which no longer carry one.
 */
describe('getDictionary memoization', () => {
  it('returns the same content for repeated reads of one locale', () => {
    const dictionary = createDictionary('repeated-reads');

    expect(getDictionary(dictionary, 'en')).toBe(
      getDictionary(dictionary, 'en')
    );
  });

  it('keeps one entry per locale', () => {
    const dictionary = createDictionary('per-locale');

    const english = getDictionary(dictionary, 'en');
    const french = getDictionary(dictionary, 'fr');

    expect(english).not.toBe(french);
    expect(String(english.title)).toBe('Hello');
    expect(String(french.title)).toBe('Bonjour');
    expect(getDictionary(dictionary, 'fr')).toBe(french);
  });

  it('treats an omitted locale as the default one', () => {
    const dictionary = createDictionary('default-locale');

    expect(getDictionary(dictionary)).toBe(getDictionary(dictionary, 'en'));
  });

  it('does not share entries between two dictionaries holding the same key', () => {
    const first = createDictionary('same-key');
    const second = createDictionary('same-key');

    expect(getDictionary(first, 'en')).not.toBe(getDictionary(second, 'en'));
  });

  /**
   * `solid-intlayer` passes a callable stand-in proxy while the chunk loads:
   * one stable object whose content changes the moment the resource resolves.
   * Memoizing it would freeze the pending, empty state forever.
   */
  it('never memoizes a callable stand-in whose content resolves later', () => {
    // Pending, the stand-in exposes an empty content — exactly what a Solid
    // loadable proxy reads out of a resource that has not resolved yet.
    let loaded: Dictionary = { key: 'stand-in', content: {} } as Dictionary;

    const standIn = new Proxy((() => undefined) as unknown as Dictionary, {
      get: (_target, property) => loaded[property as keyof Dictionary],
    });

    expect(getDictionary(standIn, 'en').title).toBeUndefined();

    loaded = createDictionary('stand-in');

    expect(String(getDictionary(standIn, 'en').title)).toBe('Hello');
  });

  it('does not serve one custom plugin set the content of another', () => {
    const dictionary = createDictionary('custom-plugins');

    const constantPlugin = (value: string): Plugins[] => [
      {
        id: `constant-${value}`,
        canHandle: (node: unknown) =>
          typeof node === 'object' &&
          node !== null &&
          (node as { nodeType?: string }).nodeType === 'translation',
        transform: () => value,
      } as unknown as Plugins,
    ];

    const first = getDictionary(dictionary, 'en', constantPlugin('first'));
    const second = getDictionary(dictionary, 'en', constantPlugin('second'));

    expect(first.title).toBe('first');
    expect(second.title).toBe('second');
  });

  it('reuses the memo when a framework hands over the same plugin array', () => {
    const dictionary = createDictionary('stable-plugins');
    const transform = vi.fn(() => 'transformed');
    const plugins = [
      {
        id: 'counting-plugin',
        canHandle: (node: unknown) =>
          typeof node === 'object' &&
          node !== null &&
          (node as { nodeType?: string }).nodeType === 'translation',
        transform,
      } as unknown as Plugins,
    ];

    // Reading `title` forces the lazy leaf transform on the first pass only.
    expect(getDictionary(dictionary, 'en', plugins).title).toBe('transformed');
    expect(getDictionary(dictionary, 'en', plugins).title).toBe('transformed');

    expect(transform).toHaveBeenCalledTimes(1);
  });

  it('resolves plural nodes with default base plugins', () => {
    const dictionary = {
      key: 'plural-dict',
      content: {
        total: {
          nodeType: 'plural',
          plural: {
            one: '{{count}} item',
            other: '{{count}} items',
          },
        },
      },
    } as unknown as Dictionary;

    const dict = getDictionary(dictionary, 'en');

    expect(typeof dict.total).toBe('function');
    expect(dict.total(1)).toBe('1 item');
    expect(dict.total(5)).toBe('5 items');
  });
});

/**
 * With no qualified dictionary in the build, `INTLAYER_DICTIONARY_SELECTOR` is
 * `"false"` and the selector resolution is compiled out.
 */
describe('getDictionary eager transform', () => {
  it('transforms every node upfront, without property getters', () => {
    const content = getDictionary(
      {
        key: 'eager',
        content: { section: { title: 'Hello', subtitle: 'World' } },
      } as unknown as Dictionary,
      'en'
    );
    const section = Object.getOwnPropertyDescriptor(content, 'section')?.value;

    expect(section).toEqual({ title: 'Hello', subtitle: 'World' });
    expect(Object.getOwnPropertyDescriptor(section, 'title')?.get).toBe(
      undefined
    );
  });

  it('resolves two dictionaries nesting each other without recursing', () => {
    const nest = (dictionaryKey: string, path: string) => ({
      nodeType: 'nested',
      nested: { dictionaryKey, path },
    });

    dictionaryRegistry.cycleA = {
      key: 'cycleA',
      content: { title: 'Title A', fromB: nest('cycleB', 'title') },
    } as unknown as Dictionary;
    dictionaryRegistry.cycleB = {
      key: 'cycleB',
      content: { title: 'Title B', fromA: nest('cycleA', 'title') },
    } as unknown as Dictionary;

    const content = getDictionary(dictionaryRegistry.cycleA, 'en') as any;

    expect(content.fromB).toBe('Title B');
    expect(content.title).toBe('Title A');
  });
});

describe('getDictionary without dictionary selectors', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('resolves a plain dictionary by locale', () => {
    vi.stubEnv('INTLAYER_DICTIONARY_SELECTOR', 'false');
    const dictionary = createDictionary('selector-disabled');

    expect(String(getDictionary(dictionary, 'fr').title)).toBe('Bonjour');
    expect(String(getDictionary(dictionary).title)).toBe('Hello');
    expect(getDictionary(dictionary, 'fr')).toBe(
      getDictionary(dictionary, 'fr')
    );
  });
});
