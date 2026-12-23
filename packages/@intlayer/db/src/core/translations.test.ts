import { describe, expect, it } from 'bun:test';
import type { Locale } from '@intlayer/types/allLocales';
import {
  type AutoFillTarget,
  applyTranslatableWrite,
  type FieldTranslations,
  getLocaleFallbackChain,
  type LocalizedValue,
  localizeRecordData,
  resolveLocalizedValue,
} from './translations';

const NOW = '2026-12-13T00:00:00.000Z';
const hashValue = (value: string): string => `hash:${value}`;
const autoFill: AutoFillTarget = {
  enabled: true,
  locales: ['en', 'fr', 'es'] as Locale[],
  overwriteManual: false,
};

/** Status of each locale. */
const statuses = (translations: FieldTranslations) =>
  Object.fromEntries(
    Object.entries(translations).map(([locale, state]) => [
      locale,
      state?.status,
    ])
  );

describe('getLocaleFallbackChain', () => {
  it('orders the requested, fallback, default and source locales without duplicates', () => {
    expect(
      getLocaleFallbackChain({
        locale: 'es' as Locale,
        fallbackLocale: 'en' as Locale,
        defaultLocale: 'en' as Locale,
        sourceLocale: 'fr' as Locale,
      })
    ).toEqual(['es', 'en', 'fr']);
  });
});

describe('resolveLocalizedValue', () => {
  const values = { fr: 'Pas bon.', es: 'No está bueno.' } as LocalizedValue;

  it('returns the requested locale when present', () => {
    expect(
      resolveLocalizedValue(values, undefined, ['es', 'fr'] as Locale[])
    ).toEqual({ value: 'No está bueno.', locale: 'es', status: undefined });
  });

  it('skips a pending locale and falls back', () => {
    expect(
      resolveLocalizedValue(
        values,
        { es: { status: 'pending', updatedAt: NOW } } as FieldTranslations,
        ['es', 'fr'] as Locale[]
      )
    ).toMatchObject({ value: 'Pas bon.', locale: 'fr' });
  });

  it('returns undefined when no locale has a value', () => {
    expect(
      resolveLocalizedValue(values, undefined, ['de'] as Locale[])
    ).toBeUndefined();
  });
});

describe('localizeRecordData', () => {
  it('resolves translatable fields, nested ones included, and reports fallbacks', () => {
    const result = localizeRecordData(
      {
        title: { fr: 'Crous 1' },
        price: 1,
        seo: { description: { fr: 'Resto', en: 'Restaurant' } },
      },
      {
        title: { fr: { status: 'source', updatedAt: NOW } },
        'seo.description': { en: { status: 'auto', updatedAt: NOW } },
      },
      ['title', 'seo.description'],
      ['en', 'fr'] as Locale[]
    );

    expect(result.data).toEqual({
      title: 'Crous 1',
      price: 1,
      seo: { description: 'Restaurant' },
    });
    expect(result.statuses).toEqual({
      title: 'missing',
      'seo.description': 'auto',
    });
    expect(result.fallbacks).toEqual({ title: 'fr' });
  });

  it('keeps a value stored before its field was translatable', () => {
    const result = localizeRecordData({ title: 'Bonjour' }, {}, ['title'], [
      'en',
      'fr',
    ] as Locale[]);

    expect(result.data).toEqual({ title: 'Bonjour' });
    expect(result.statuses).toEqual({ title: 'missing' });
  });
});

describe('applyTranslatableWrite', () => {
  it('inserts in one locale: source, other locales pending', () => {
    const result = applyTranslatableWrite({
      previousValue: undefined,
      previousTranslations: undefined,
      input: 'Mon premier article',
      locale: 'fr' as Locale,
      sourceLocale: 'fr' as Locale,
      autoFill,
      hashValue,
      now: NOW,
    });

    expect(result.value).toEqual({ fr: 'Mon premier article' });
    expect(statuses(result.translations)).toEqual({
      fr: 'source',
      en: 'pending',
      es: 'pending',
    });
    expect(result.sourceChanged).toBe(true);
  });

  it('inserts several locales: the source locale is source, others manual', () => {
    const result = applyTranslatableWrite({
      previousValue: undefined,
      previousTranslations: undefined,
      input: { fr: 'Bonjour', en: 'Hello' } as LocalizedValue,
      locale: 'fr' as Locale,
      sourceLocale: 'fr' as Locale,
      autoFill,
      hashValue,
      now: NOW,
    });

    expect(statuses(result.translations)).toEqual({
      fr: 'source',
      en: 'manual',
      es: 'pending',
    });
    expect(result.translations.en?.sourceHash).toBe('hash:Bonjour');
  });

  it('updates the source: auto goes back to pending, manual becomes stale', () => {
    const result = applyTranslatableWrite({
      previousValue: {
        fr: 'Bonjour',
        en: 'Hello',
        es: 'Hola',
      } as LocalizedValue,
      previousTranslations: {
        fr: { status: 'source', sourceHash: 'hash:Bonjour', updatedAt: NOW },
        en: { status: 'manual', sourceHash: 'hash:Bonjour', updatedAt: NOW },
        es: { status: 'auto', sourceHash: 'hash:Bonjour', updatedAt: NOW },
      } as FieldTranslations,
      input: 'Salut',
      locale: 'fr' as Locale,
      sourceLocale: 'fr' as Locale,
      autoFill,
      hashValue,
      now: NOW,
    });

    expect(statuses(result.translations)).toEqual({
      fr: 'source',
      en: 'stale',
      es: 'pending',
    });
    // Manual values are never overwritten.
    expect(result.value.en).toBe('Hello');
    expect(result.pendingLocales).toEqual(['es']);
  });

  it('re-translates manual values with overwriteManual', () => {
    const result = applyTranslatableWrite({
      previousValue: { fr: 'Bonjour', en: 'Hello' } as LocalizedValue,
      previousTranslations: {
        fr: { status: 'source', sourceHash: 'hash:Bonjour', updatedAt: NOW },
        en: { status: 'manual', updatedAt: NOW },
      } as FieldTranslations,
      input: 'Salut',
      locale: 'fr' as Locale,
      sourceLocale: 'fr' as Locale,
      autoFill: { ...autoFill, overwriteManual: true },
      hashValue,
      now: NOW,
    });

    expect(result.translations.en?.status).toBe('pending');
  });

  it('marks auto translations stale when Auto-fill is off', () => {
    const result = applyTranslatableWrite({
      previousValue: { fr: 'Bonjour', en: 'Hello' } as LocalizedValue,
      previousTranslations: {
        fr: { status: 'source', sourceHash: 'hash:Bonjour', updatedAt: NOW },
        en: { status: 'auto', updatedAt: NOW },
      } as FieldTranslations,
      input: 'Salut',
      locale: 'fr' as Locale,
      sourceLocale: 'fr' as Locale,
      autoFill: { ...autoFill, enabled: false },
      hashValue,
      now: NOW,
    });

    expect(statuses(result.translations)).toEqual({
      fr: 'source',
      en: 'stale',
    });
  });

  it('marks the locales Auto-fill does not cover stale', () => {
    const result = applyTranslatableWrite({
      previousValue: {
        fr: 'Bonjour',
        en: 'Hello',
        es: 'Hola',
        de: 'Hallo',
      } as LocalizedValue,
      previousTranslations: {
        fr: { status: 'source', sourceHash: 'hash:Bonjour', updatedAt: NOW },
        en: { status: 'auto', updatedAt: NOW },
        es: { status: 'auto', updatedAt: NOW },
        de: { status: 'manual', updatedAt: NOW },
      } as FieldTranslations,
      input: 'Salut',
      locale: 'fr' as Locale,
      sourceLocale: 'fr' as Locale,
      autoFill: {
        enabled: true,
        locales: ['en'] as Locale[],
        overwriteManual: true,
      },
      hashValue,
      now: NOW,
    });

    expect(statuses(result.translations)).toEqual({
      fr: 'source',
      en: 'pending',
      es: 'stale',
      de: 'stale',
    });
  });

  it('changes nothing when the source value is the same', () => {
    const previousTranslations = {
      fr: { status: 'source', sourceHash: 'hash:Bonjour', updatedAt: NOW },
      en: { status: 'auto', sourceHash: 'hash:Bonjour', updatedAt: NOW },
    } as FieldTranslations;
    const result = applyTranslatableWrite({
      previousValue: { fr: 'Bonjour', en: 'Hello' } as LocalizedValue,
      previousTranslations,
      input: 'Bonjour',
      locale: 'fr' as Locale,
      sourceLocale: 'fr' as Locale,
      autoFill,
      hashValue,
      now: NOW,
    });

    expect(result.sourceChanged).toBe(false);
    expect(result.translations).toEqual(previousTranslations);
  });

  it('writes another locale as manual', () => {
    const result = applyTranslatableWrite({
      previousValue: { fr: 'Bonjour' } as LocalizedValue,
      previousTranslations: {
        fr: { status: 'source', sourceHash: 'hash:Bonjour', updatedAt: NOW },
        en: { status: 'pending', updatedAt: NOW },
      } as FieldTranslations,
      input: 'My very first post',
      locale: 'en' as Locale,
      sourceLocale: 'fr' as Locale,
      autoFill,
      hashValue,
      now: NOW,
    });

    expect(result.value).toEqual({ fr: 'Bonjour', en: 'My very first post' });
    expect(result.translations.en).toEqual({
      status: 'manual',
      sourceHash: 'hash:Bonjour',
      updatedAt: NOW,
    });
  });
});
