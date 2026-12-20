import { describe, expect, it } from 'bun:test';
import type { Locale } from '@intlayer/types/allLocales';
import {
  applyTransformSteps,
  type TransformableRecord,
} from './applyTransformSteps';
import { isDatabaseError } from './DatabaseError';
import { transform } from './transformSteps';

const options = {
  table: 'item',
  hashValue: (value: string) => `hash:${value}`,
  now: '2026-12-15T00:00:00.000Z',
};

const createRecord = (
  data: TransformableRecord['data'],
  translations: TransformableRecord['translations'] = {}
): TransformableRecord => ({
  data,
  translations,
  sourceLocale: 'en' as Locale,
});

describe('applyTransformSteps', () => {
  it('wraps a translatable field and moves its translation states', () => {
    const result = applyTransformSteps(
      createRecord(
        { title: { en: 'Crous', fr: 'Crous FR' } },
        { title: { fr: { status: 'auto', updatedAt: '' } } }
      ),
      [
        transform.wrap('title', {
          into: 'text',
          defaults: { emphasis: false },
        }),
      ],
      options
    );

    expect(result.data).toEqual({
      title: { text: { en: 'Crous', fr: 'Crous FR' }, emphasis: false },
    });
    expect(result.translations).toEqual({
      'title.text': { fr: { status: 'auto', updatedAt: '' } },
    });
  });

  it('renames, casts, maps and drops fields', () => {
    const result = applyTransformSteps(
      createRecord({ name: 'Shoe', price: '12', status: 'draft', legacy: 1 }),
      [
        transform.rename('name', 'title'),
        transform.cast('price', 'number'),
        transform.mapEnum('status', { draft: 'unpublished' }),
        transform.drop('legacy'),
        transform.setDefault('stock', 0),
      ],
      options
    );

    expect(result.data).toEqual({
      title: 'Shoe',
      price: 12,
      status: 'unpublished',
      stock: 0,
    });
  });

  it('turns a field translatable in the source locale', () => {
    const result = applyTransformSteps(
      createRecord({ title: 'Hello' }),
      [transform.toTranslatable('title')],
      options
    );

    expect(result.data).toEqual({ title: { en: 'Hello' } });
    expect(result.translations.title?.en).toEqual({
      status: 'source',
      sourceHash: 'hash:Hello',
      updatedAt: options.now,
    });
  });

  it('unwraps an object and keeps only the states of the kept key', () => {
    const result = applyTransformSteps(
      createRecord(
        { title: { text: { en: 'A' }, note: { en: 'B' } } },
        {
          'title.text': { en: { status: 'source', updatedAt: '' } },
          'title.note': { en: { status: 'source', updatedAt: '' } },
        }
      ),
      [transform.unwrap('title', { from: 'text' })],
      options
    );

    expect(result.data).toEqual({ title: { en: 'A' } });
    expect(Object.keys(result.translations)).toEqual(['title']);
  });

  it('fails a record whose value cannot be cast', () => {
    try {
      applyTransformSteps(
        createRecord({ price: 'abc' }),
        [transform.cast('price', 'number')],
        options
      );
      expect.unreachable();
    } catch (error) {
      expect(isDatabaseError(error, 'VALIDATION_FAILED')).toBe(true);
    }
  });
});
