import { describe, expect, it } from 'bun:test';
import { isDatabaseError, parseFilter, parseOrderBy } from '@intlayer/db/core';
import { Types } from 'mongoose';
import type { RecordDocument } from '@/types/database.types';
import { getTestTableContext } from './databaseTestFixtures';
import {
  encodeCursor,
  filterToMongo,
  getCursorCondition,
  getSortCollation,
  toMongoSort,
  toMongoSortKeys,
} from './filterToMongo';

const { analysis } = getTestTableContext('post');

const translate = (where: unknown, locale = 'fr') =>
  filterToMongo(parseFilter(where, analysis, { locale }));

describe('filterToMongo', () => {
  it('maps monolingual fields under data and scalars to equality', () => {
    expect(translate({ slug: 'hello' })).toEqual({ 'data.slug': 'hello' });
  });

  it('compares translatable fields in the locale of the request', () => {
    expect(translate({ title: { contains: 'a.b' } }, 'fr')).toEqual({
      'data.title.fr': { $regex: 'a\\.b', $options: 'i' },
    });
  });

  it('maps system fields and converts ids', () => {
    const id = new Types.ObjectId().toHexString();

    expect(translate({ _id: { in: [id] } })).toEqual({
      _id: { $in: [new Types.ObjectId(id)] },
    });
    expect(
      translate({ _createdAt: { gte: '2026-01-01T00:00:00.000Z' } })
    ).toEqual({
      createdAt: { $gte: new Date('2026-01-01T00:00:00.000Z') },
    });
  });

  it('refuses a malformed record id', () => {
    expect(() => translate({ _id: 'not-an-id' })).toThrowError(
      expect.objectContaining({ code: 'INVALID_ARGUMENTS' })
    );
  });

  it('treats null as absent for exists', () => {
    expect(translate({ publishedAt: { exists: false } })).toEqual({
      'data.publishedAt': null,
    });
    expect(translate({ publishedAt: { exists: true } })).toEqual({
      'data.publishedAt': { $ne: null },
    });
  });

  it('nests and / or', () => {
    expect(translate({ or: [{ slug: 'a' }, { views: { gt: 3 } }] })).toEqual({
      $or: [
        { $and: [{ 'data.slug': 'a' }] },
        { $and: [{ 'data.views': { $gt: 3 } }] },
      ],
    });
  });

  it('never lets a raw operator through', () => {
    expect(() => translate({ slug: { $ne: 'a' } })).toThrowError();
  });
});

describe('sort and cursor', () => {
  const sortKeys = parseOrderBy({ title: 'asc', views: 'desc' }, analysis, {
    locale: 'fr',
  });
  const mongoSortKeys = toMongoSortKeys(sortKeys);

  const createRecord = (data: Record<string, unknown>): RecordDocument =>
    ({
      _id: new Types.ObjectId(),
      data,
      createdAt: new Date(),
      updatedAt: new Date(),
    }) as RecordDocument;

  it('appends _id and sorts translatable fields in their locale', () => {
    expect(toMongoSort(mongoSortKeys)).toEqual({
      'data.title.fr': 1,
      'data.views': -1,
      _id: 1,
    });
    expect(getSortCollation(sortKeys)).toEqual({ locale: 'fr' });
  });

  it('builds the keyset condition after the last record', () => {
    const record = createRecord({ title: { fr: 'Bonjour' }, views: 4 });
    const condition = getCursorCondition(
      encodeCursor(record, mongoSortKeys),
      mongoSortKeys
    );

    expect(condition).toEqual({
      $or: [
        { 'data.title.fr': { $gt: 'Bonjour' } },
        {
          $and: [
            { 'data.title.fr': 'Bonjour' },
            {
              $or: [{ 'data.views': { $lt: 4 } }, { 'data.views': null }],
            },
          ],
        },
        {
          $and: [
            { 'data.title.fr': 'Bonjour' },
            { 'data.views': 4 },
            { _id: { $gt: record._id } },
          ],
        },
      ],
    });
  });

  it('continues after a missing value in ascending order', () => {
    const record = createRecord({ views: 2 });
    const condition = getCursorCondition(
      encodeCursor(record, mongoSortKeys),
      mongoSortKeys
    );

    expect(condition.$or?.[0]).toEqual({ 'data.title.fr': { $ne: null } });
  });

  it('refuses a cursor carrying a MongoDB operator or an invalid date', () => {
    const createCursor = (values: unknown[]): string =>
      Buffer.from(
        JSON.stringify({ values, id: new Types.ObjectId().toHexString() })
      ).toString('base64url');
    const dateSortKeys = toMongoSortKeys(
      parseOrderBy({ _createdAt: 'asc' }, analysis, { locale: 'fr' })
    );

    expect(() =>
      getCursorCondition(createCursor([{ $ne: null }, 4]), mongoSortKeys)
    ).toThrow('The cursor does not match this list.');
    expect(() =>
      getCursorCondition(createCursor(['Bonjour', ['a']]), mongoSortKeys)
    ).toThrow('The cursor does not match this list.');
    expect(() =>
      getCursorCondition(createCursor(['not a date']), dateSortKeys)
    ).toThrow('The cursor does not match this list.');
  });

  it('refuses a cursor of another list', () => {
    const otherKeys = toMongoSortKeys([]);
    const cursor = encodeCursor(createRecord({}), otherKeys);

    try {
      getCursorCondition(cursor, mongoSortKeys);
      expect.unreachable();
    } catch (error) {
      expect(isDatabaseError(error, 'INVALID_ARGUMENTS')).toBe(true);
    }
  });
});
