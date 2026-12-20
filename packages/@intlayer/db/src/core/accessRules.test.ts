import { describe, expect, it } from 'bun:test';
import { z } from 'zod';
import { translatable } from '../schema/metadata';
import { serializeTableSchema } from '../schema/serializeTableSchema';
import {
  assertEndUserCanModify,
  assertPublicReadReferences,
  normalizeDatabaseAuth,
  normalizeOwnerRule,
  normalizePublicRead,
  type PublicCaller,
  prepareEndUserInsert,
  resolvePublicReadScope,
  type TableAccessRules,
  toPublicRecord,
} from './accessRules';
import type { StoredRecord } from './adapter';
import { DatabaseError, type DatabaseErrorCode } from './DatabaseError';
import { parseFilter } from './filters';
import { analyzeTableSchema } from './jsonSchema';

const { jsonSchema } = await serializeTableSchema(
  'restaurant',
  z.object({
    name: z.string().max(80),
    description: translatable(z.string().max(2000)),
    city: z.string().max(80),
    ownerId: z.string(),
    status: z.enum(['draft', 'published']),
  })
);
const analysis = analyzeTableSchema(jsonSchema);

const rules: TableAccessRules = {
  publicRead: normalizePublicRead({
    where: { status: 'published' },
    fields: ['name', 'description', 'city'],
  }),
  owner: normalizeOwnerRule({
    field: 'ownerId',
    allow: ['read', 'insert', 'update', 'delete'],
    writableFields: ['name', 'description', 'city'],
  }),
};

const anonymous: PublicCaller = { kind: 'anonymous' };
const alice: PublicCaller = { kind: 'endUser', subject: 'user_alice' };
const input = { table: 'restaurant', analysis, locale: 'en' };

/** Code of the {@link DatabaseError} thrown by `run`. */
const getErrorCode = (run: () => unknown): DatabaseErrorCode => {
  try {
    run();
  } catch (error) {
    if (error instanceof DatabaseError) return error.code;
  }
  throw new Error('Expected a DatabaseError');
};

/** Stored record of `ownerId`, with authors and translation states. */
const createRecord = (ownerId: string): StoredRecord => ({
  _id: `record_${ownerId}`,
  table: 'restaurant',
  data: {
    name: 'Casa',
    description: 'Tapas',
    city: 'Madrid',
    ownerId,
    status: 'draft',
  },
  sourceLocale: 'es',
  translationStatuses: { description: 'auto' },
  schemaVersion: 1,
  schemaValid: true,
  createdAt: new Date(0),
  updatedAt: new Date(0),
  createdBy: { kind: 'endUser', id: ownerId },
  updatedBy: { kind: 'endUser', id: ownerId },
});

describe('normalization', () => {
  it('expands publicRead', () => {
    expect(normalizePublicRead()).toBe(false);
    expect(normalizePublicRead(true)).toEqual({});
    expect(normalizePublicRead({ fields: ['name'] })).toEqual({
      fields: ['name'],
    });
  });

  it('expands owner and deduplicates operations', () => {
    expect(normalizeOwnerRule()).toBeNull();
    expect(
      normalizeOwnerRule({ field: 'ownerId', allow: ['read', 'read'] })
    ).toEqual({ field: 'ownerId', allow: ['read'], writableFields: [] });
  });

  it('lists one or several issuers', () => {
    const issuer = {
      jwksURL: 'https://example.com/jwks',
      issuer: 'https://example.com',
      audience: 'intlayer',
    };

    expect(normalizeDatabaseAuth()).toEqual([]);
    expect(normalizeDatabaseAuth({ jwt: issuer })).toEqual([issuer]);
    expect(normalizeDatabaseAuth({ jwt: [issuer, issuer] })).toHaveLength(2);
  });
});

describe('resolvePublicReadScope', () => {
  it('limits a visitor to the public records and fields', () => {
    const scope = resolvePublicReadScope({
      ...input,
      rules,
      caller: anonymous,
    });

    expect(scope.filter).toEqual(
      parseFilter({ status: 'published' }, analysis, { locale: 'en' })
    );
    expect(scope.publicFields).toEqual(['name', 'description', 'city']);
    expect(scope.queryableFields?.has('_id')).toBe(true);
    expect(scope.queryableFields?.has('ownerId')).toBe(false);
  });

  it('adds the records of an end user to the public ones', () => {
    const scope = resolvePublicReadScope({ ...input, rules, caller: alice });

    expect(scope.filter).toEqual({
      type: 'or',
      conditions: [
        parseFilter({ status: 'published' }, analysis, { locale: 'en' }),
        {
          type: 'condition',
          field: 'ownerId',
          operator: 'eq',
          value: 'user_alice',
          kind: 'string',
        },
      ],
    });
    expect(scope.queryableFields?.has('status')).toBe(false);
  });

  it('reads the own records with every field when the filter pins the owner', () => {
    for (const where of [
      { ownerId: 'user_alice' },
      { ownerId: { eq: 'user_alice' } },
    ]) {
      const scope = resolvePublicReadScope({
        ...input,
        rules,
        caller: alice,
        where,
      });

      expect(scope.queryableFields).toBeNull();
      expect(scope.filter).toMatchObject({
        field: 'ownerId',
        value: 'user_alice',
      });
    }
  });

  it('does not let an end user pin the owner field to someone else', () => {
    const scope = resolvePublicReadScope({
      ...input,
      rules,
      caller: alice,
      where: { ownerId: 'user_bob' },
    });

    expect(
      getErrorCode(() =>
        assertPublicReadReferences(scope, {
          filter: parseFilter({ ownerId: 'user_bob' }, analysis, {
            locale: 'en',
          }),
        })
      )
    ).toBe('INVALID_ARGUMENTS');
  });

  it('keeps an owner-only table closed to visitors', () => {
    const ownerOnly = { ...rules, publicRead: false as const };

    expect(
      getErrorCode(() =>
        resolvePublicReadScope({
          ...input,
          rules: ownerOnly,
          caller: anonymous,
        })
      )
    ).toBe('UNAUTHORIZED');
    expect(
      resolvePublicReadScope({ ...input, rules: ownerOnly, caller: alice })
        .queryableFields
    ).toBeNull();
    expect(
      getErrorCode(() =>
        resolvePublicReadScope({
          ...input,
          rules: { publicRead: false, owner: null },
          caller: alice,
        })
      )
    ).toBe('TABLE_NOT_PUBLIC');
  });

  it('applies no filter when every record is public', () => {
    const scope = resolvePublicReadScope({
      ...input,
      rules: { publicRead: {}, owner: null },
      caller: anonymous,
    });

    expect(scope.filter).toBeNull();
    expect(scope.queryableFields).toBeNull();
  });
});

describe('assertPublicReadReferences', () => {
  const scope = resolvePublicReadScope({ ...input, rules, caller: anonymous });

  it('accepts public and system fields', () => {
    expect(() =>
      assertPublicReadReferences(scope, {
        filter: parseFilter({ city: 'Madrid' }, analysis, { locale: 'en' }),
        orderBy: ['_createdAt', 'name'],
        select: ['name', 'description'],
      })
    ).not.toThrow();
  });

  it('refuses a hidden field in a filter, a sort, a selection or an include', () => {
    const hiddenFilter = parseFilter({ status: 'draft' }, analysis, {
      locale: 'en',
    });

    for (const references of [
      { filter: hiddenFilter },
      { orderBy: ['ownerId'] },
      { select: ['status'] },
      { include: ['ownerId'] },
    ]) {
      expect(
        getErrorCode(() => assertPublicReadReferences(scope, references))
      ).toBe('INVALID_ARGUMENTS');
    }
  });
});

describe('toPublicRecord', () => {
  const scope = resolvePublicReadScope({ ...input, rules, caller: alice });

  it("keeps another user's public fields only", () => {
    const record = toPublicRecord(createRecord('user_bob'), scope);

    expect(record.data).toEqual({
      name: 'Casa',
      description: 'Tapas',
      city: 'Madrid',
    });
    expect(record).not.toHaveProperty('translationStatuses');
    expect(record).not.toHaveProperty('createdBy');
    expect(record).not.toHaveProperty('updatedBy');
  });

  it('keeps every field of an own record, without its authors', () => {
    const record = toPublicRecord(createRecord('user_alice'), scope);

    expect(record.data).toMatchObject({
      ownerId: 'user_alice',
      status: 'draft',
    });
    expect(record.translationStatuses).toEqual({ description: 'auto' });
    expect(record).not.toHaveProperty('createdBy');
  });
});

describe('end-user writes', () => {
  const writeInput = { table: 'restaurant', rules, caller: alice };

  it('sets the owner of an insertion', () => {
    expect(prepareEndUserInsert(writeInput, { name: 'Casa' })).toEqual({
      name: 'Casa',
      ownerId: 'user_alice',
    });
  });

  it('refuses visitors, forbidden operations and non-writable fields', () => {
    expect(
      getErrorCode(() =>
        prepareEndUserInsert({ ...writeInput, caller: anonymous }, {})
      )
    ).toBe('UNAUTHORIZED');
    expect(
      getErrorCode(() =>
        prepareEndUserInsert(
          {
            ...writeInput,
            rules: {
              ...rules,
              owner: normalizeOwnerRule({ field: 'ownerId', allow: ['read'] }),
            },
          },
          {}
        )
      )
    ).toBe('PERMISSION_DENIED');

    for (const data of [
      { ownerId: 'user_bob' },
      { status: 'published' },
      { 'seo.title': 'x' },
    ]) {
      expect(getErrorCode(() => prepareEndUserInsert(writeInput, data))).toBe(
        'PERMISSION_DENIED'
      );
    }
  });

  it("answers 404 for another user's record or a missing one", () => {
    expect(
      getErrorCode(() =>
        assertEndUserCanModify(writeInput, 'delete', createRecord('user_bob'))
      )
    ).toBe('RECORD_NOT_FOUND');
    expect(
      getErrorCode(() => assertEndUserCanModify(writeInput, 'delete', null))
    ).toBe('RECORD_NOT_FOUND');
    expect(() =>
      assertEndUserCanModify(writeInput, 'delete', createRecord('user_alice'))
    ).not.toThrow();
  });

  it('limits the patch of an own record to the writable fields', () => {
    expect(() =>
      assertEndUserCanModify(writeInput, 'update', createRecord('user_alice'), {
        name: 'Casa Nueva',
      })
    ).not.toThrow();
    expect(
      getErrorCode(() =>
        assertEndUserCanModify(
          writeInput,
          'update',
          createRecord('user_alice'),
          { ownerId: 'user_bob' }
        )
      )
    ).toBe('PERMISSION_DENIED');
  });
});
