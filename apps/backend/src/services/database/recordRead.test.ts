import { describe, expect, it } from 'bun:test';
import type { Locale } from '@intlayer/types/allLocales';
import { Types } from 'mongoose';
import type { RecordDocument } from '@/types/database.types';
import { getTestTableContext } from './databaseTestFixtures';
import { toRecordAPI, toVariantAPI } from './recordRead';

const context = getTestTableContext('post');
const createdAt = new Date('2026-12-01T00:00:00.000Z');

const record: RecordDocument = {
  _id: new Types.ObjectId(),
  projectId: new Types.ObjectId(),
  environmentId: null,
  table: 'post',
  variantOf: null,
  data: {
    title: { en: 'Hello', fr: 'Bonjour' },
    slug: 'hello',
    views: 3,
    publishedAt: createdAt,
  },
  sourceLocale: 'en' as Locale,
  translations: {
    title: {
      en: { status: 'source', updatedAt: createdAt.toISOString() },
      fr: { status: 'stale', updatedAt: createdAt.toISOString() },
    },
  },
  schemaVersion: 1,
  schemaValid: true,
  sizeBytes: 100,
  createdAt,
  updatedAt: createdAt,
};

describe('toRecordAPI', () => {
  it('returns every locale and the translation states without locale', () => {
    const wire = toRecordAPI(context, record, null);

    expect(wire.data.title).toEqual({ en: 'Hello', fr: 'Bonjour' });
    expect(wire.data.publishedAt).toBe(createdAt.toISOString());
    expect(wire.translations?.title?.fr?.status).toBe('stale');
    expect(wire.createdAt).toBe(createdAt.toISOString());
  });

  it('resolves translatable fields with fallback and statuses', () => {
    const wire = toRecordAPI(context, record, null, {
      locale: 'es' as Locale,
      withTranslationStatus: true,
    });

    expect(wire.data.title).toBe('Hello');
    expect(wire.translationStatuses).toEqual({ title: 'missing' });
    expect(wire.translations).toBeUndefined();
  });

  it('keeps the selected fields only', () => {
    const wire = toRecordAPI(context, record, null, { select: ['slug'] });

    expect(wire.data).toEqual({ slug: 'hello' });
  });

  it('serves a variant over its base', () => {
    const variant: RecordDocument = {
      ...record,
      _id: new Types.ObjectId(),
      variantOf: record._id,
      variant: 'short',
      variantKey: 'short',
      data: { title: { en: 'Hi' } },
      translations: {
        title: { en: { status: 'source', updatedAt: createdAt.toISOString() } },
      },
    };
    const wire = toRecordAPI(context, record, variant, {
      locale: 'fr' as Locale,
      withVariant: true,
    });

    expect(wire.data.title).toBe('Hi');
    expect(wire.data.slug).toBe('hello');
    expect(wire.variant).toBe('short');
    expect(toVariantAPI(variant)).toEqual(
      expect.objectContaining({
        variantKey: 'short',
        data: { title: { en: 'Hi' } },
      })
    );
  });
});
