// @vitest-environment node
import { describe, expect, it } from 'bun:test';
import i18next, {
  isSafeLanguageCode as upstreamIsSafeLanguageCode,
  keyFromSelector as upstreamKeyFromSelector,
} from 'i18next';
import { isSafeLanguageCode } from './isSafeLanguageCode';
import { keyFromSelector } from './keyFromSelector';

type Selector = (path: Record<string, Record<string, unknown>>) => unknown;

const SELECTORS: Selector[] = [
  ($) => $.title,
  ($) => $.home!.title,
  ($) => ($.home!.hero as Record<string, unknown>).cta,
  ($) => $.common!.save,
];

const OPTIONS: object[] = [
  {},
  { keySeparator: '/' },
  { ns: ['translation', 'home'] },
  { ns: ['home'] },
  { ns: 'home', enableSelector: 'strict' },
  { ns: ['common', 'home'], nsSeparator: '::' },
  { ns: ['translation', 'home'], nsSeparator: false },
];

describe('keyFromSelector', () => {
  it.each(OPTIONS)('builds the same keys as upstream with %j', (options) => {
    for (const selector of SELECTORS) {
      expect(
        (keyFromSelector as unknown as (s: Selector, o: object) => string)(
          selector,
          options
        )
      ).toBe(
        (
          upstreamKeyFromSelector as unknown as (
            s: Selector,
            o: object
          ) => string
        )(selector, options)
      );
    }
  });

  it('matches upstream t() key resolution for an unknown key', () => {
    const upstreamInstance = i18next.createInstance();
    void upstreamInstance.init({ lng: 'en', initAsync: false });
    expect(
      (upstreamInstance.t as unknown as (s: Selector) => string)(($) => $.a!.b)
    ).toBe('a.b');
  });
});

describe('isSafeLanguageCode', () => {
  it.each([
    'en',
    'en-US',
    'zh_Hant',
    'sr@latin',
    'a.b',
    '../etc',
    'a..b',
    '__proto__',
    'constructor',
    'prototype',
    '',
    'x'.repeat(128),
    'x'.repeat(129),
    'en US',
    'en/US',
    42,
    undefined,
  ])('classifies %j like upstream', (code) => {
    expect(isSafeLanguageCode(code)).toBe(upstreamIsSafeLanguageCode(code));
  });
});
