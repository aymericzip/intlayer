import { describe, expect, it } from 'bun:test';
import { isDatabaseError, type PlainObject } from '@intlayer/db/core';
import type { Locale } from '@intlayer/types/allLocales';
import { getTestTableContext } from './databaseTestFixtures';
import {
  assertAllowedWriteLocales,
  getHeldReferences,
  getUniqueKeys,
  hashSourceValue,
  isTranslationOnlyPatch,
  prepareRecordData,
  prepareVariantData,
  promoteVariantData,
} from './recordData';

const context = getTestTableContext('post');
const now = new Date('2026-12-14T10:00:00.000Z');
const fr = 'fr' as Locale;
const en = 'en' as Locale;

const insert = (input: PlainObject, locale?: Locale) =>
  prepareRecordData({ context, input, mode: 'insert', locale, now });

/** Catches the `DatabaseError` of `work`. */
const catchDatabaseError = (work: () => unknown) => {
  try {
    work();
  } catch (error) {
    if (isDatabaseError(error)) return error;
    throw error;
  }
  throw new Error('Expected a DatabaseError.');
};

describe('prepareRecordData', () => {
  it('stores a translatable string in the write locale, the source locale', () => {
    const prepared = insert({ title: 'Bonjour', slug: 'bonjour' }, fr);

    expect(prepared.sourceLocale).toBe('fr');
    expect(prepared.data.title).toEqual({ fr: 'Bonjour' });
    expect(prepared.translations.title?.fr).toEqual({
      status: 'source',
      sourceHash: hashSourceValue('Bonjour'),
      updatedAt: now.toISOString(),
    });
  });

  it('applies defaults and revives dates', () => {
    const prepared = insert({
      title: 'Hello',
      slug: 'hello',
      publishedAt: '2026-12-01T08:00:00.000Z',
    });

    expect(prepared.data.views).toBe(0);
    expect(prepared.data.publishedAt).toEqual(
      new Date('2026-12-01T08:00:00.000Z')
    );
  });

  it('marks a value written in another locale as manual', () => {
    const created = insert({ title: 'Hello', slug: 'hello' }, en);
    const patched = prepareRecordData({
      context,
      input: { title: 'Bonjour' },
      mode: 'patch',
      previous: created,
      locale: fr,
      now,
    });

    expect(patched.data.title).toEqual({ en: 'Hello', fr: 'Bonjour' });
    expect(patched.translations.title?.fr?.status).toBe('manual');
    expect(patched.data.slug).toBe('hello');
  });

  it('marks translations stale when the source changes', () => {
    const created = insert({
      title: { en: 'Hello', fr: 'Bonjour' },
      slug: 'a',
    });
    const patched = prepareRecordData({
      context,
      input: { title: 'Hi' },
      mode: 'patch',
      previous: created,
      locale: en,
      now,
    });

    expect(patched.translations.title?.fr?.status).toBe('stale');
    expect(patched.data.title).toEqual({ en: 'Hi', fr: 'Bonjour' });
  });

  it('keeps a nested translatable field when its parent is replaced without it', () => {
    const created = insert({
      title: 'Hello',
      slug: 'a',
      seo: { description: 'Desc', keywords: 'x' },
    });
    const patched = prepareRecordData({
      context,
      input: { seo: { keywords: 'y' } },
      mode: 'patch',
      previous: created,
      now,
    });

    expect(patched.data.seo).toEqual({
      description: { en: 'Desc' },
      keywords: 'y',
    });
  });

  it('reports schema issues with their path', () => {
    const error = catchDatabaseError(() =>
      insert({ title: 'A title longer than twenty', slug: 'Not A Slug' })
    );

    expect(error.code).toBe('VALIDATION_FAILED');
    expect(
      (error.details.issues as { path: string }[]).map((issue) => issue.path)
    ).toEqual(expect.arrayContaining(['title.en', 'slug']));
  });

  it('refuses unknown fields and unknown locales', () => {
    expect(
      catchDatabaseError(() => insert({ title: 'A', slug: 'a', extra: 1 })).code
    ).toBe('VALIDATION_FAILED');
    expect(
      catchDatabaseError(() =>
        insert({ title: { en: 'A', xx: 'B' }, slug: 'a' })
      ).details.issues
    ).toEqual([
      expect.objectContaining({ path: 'title.xx', code: 'unknown_locale' }),
    ]);
  });
});

describe('access checks', () => {
  it('detects a translation-only patch', () => {
    expect(
      isTranslationOnlyPatch(context, { title: 'Hola' }, 'es' as Locale, en)
    ).toBe(true);
    expect(isTranslationOnlyPatch(context, { title: 'Hi' }, en, en)).toBe(
      false
    );
    expect(
      isTranslationOnlyPatch(
        context,
        { seo: { description: { fr: 'D' } } },
        undefined,
        en
      )
    ).toBe(true);
    expect(isTranslationOnlyPatch(context, { slug: 'b' }, fr, en)).toBe(false);
  });

  it('restricts the locales a member writes', () => {
    expect(() =>
      assertAllowedWriteLocales(context, { title: 'Bonjour' }, fr, [fr])
    ).not.toThrow();
    expect(
      catchDatabaseError(() =>
        assertAllowedWriteLocales(context, { title: { en: 'Hi' } }, fr, [fr])
      ).code
    ).toBe('LOCALE_NOT_ALLOWED');
    expect(
      catchDatabaseError(() =>
        assertAllowedWriteLocales(context, { slug: 'a' }, fr, [fr])
      ).details.field
    ).toBe('slug');
    expect(() =>
      assertAllowedWriteLocales(context, { slug: 'a' }, fr, null)
    ).not.toThrow();
  });
});

describe('unique keys and references', () => {
  it('indexes the unique fields with a value', () => {
    expect(getUniqueKeys(context, { slug: 'hello' })).toEqual([
      { field: 'slug', locale: null, value: '["hello"]' },
    ]);
    expect(getUniqueKeys(context, {})).toEqual([]);
  });

  it('lists the references of a record, one per id', () => {
    expect(
      getHeldReferences(context, {
        authorId: 'a1',
        tagIds: ['t1', 't2', 't1'],
      })
    ).toEqual([
      {
        field: 'authorId',
        toTable: 'author',
        toId: 'a1',
        onDelete: 'restrict',
      },
      { field: 'tagIds', toTable: 'tag', toId: 't1', onDelete: 'unlink' },
      { field: 'tagIds', toTable: 'tag', toId: 't2', onDelete: 'unlink' },
    ]);
  });
});

describe('variants', () => {
  const base = insert({ title: { en: 'Hello', fr: 'Bonjour' }, slug: 'a' });

  it('stores the overridden fields only, translatable ones replaced as a whole', () => {
    const variant = prepareVariantData({
      context,
      base,
      input: { title: 'Hey' },
      locale: en,
      now,
    });

    expect(variant.data).toEqual({ title: { en: 'Hey' } });
    expect(variant.translations.title?.en?.status).toBe('source');
  });

  it('validates the record served through the variant', () => {
    expect(
      catchDatabaseError(() =>
        prepareVariantData({ context, base, input: { views: -1 }, now })
      ).code
    ).toBe('VALIDATION_FAILED');
  });

  it('promotes a variant into its base', () => {
    const variant = prepareVariantData({
      context,
      base,
      input: { title: 'Hey' },
      locale: en,
      now,
    });
    const promoted = promoteVariantData(context, base, variant);

    expect(promoted.data.title).toEqual({ en: 'Hey' });
    expect(promoted.data.slug).toBe('a');
    expect(promoted.translations.title?.fr).toBeUndefined();
  });
});
