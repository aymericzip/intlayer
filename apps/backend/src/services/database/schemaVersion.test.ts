import { describe, expect, it } from 'bun:test';
import type { DatabaseRecordAPI } from '@intlayer/backend-contract/database';
import { isDatabaseError } from '@intlayer/db/core';
import { getTestTableContext } from './databaseTestFixtures';
import {
  resolveServedSchema,
  toServedRecord,
  toStoredWrite,
} from './schemaVersion';
import type { TableContext } from './tableContext';

/** `post` at version 2, whose `name` field became `title`. */
const createTable = (isInvertible = true, servedDays = 7): TableContext => {
  const context = getTestTableContext('post');

  return {
    ...context,
    document: {
      ...context.document,
      version: 2,
      schemaHash: 'sha256:v2',
      previousVersion: {
        version: 1,
        schemaHash: 'sha256:v1',
        servedUntil: new Date(Date.now() + servedDays * 86_400_000),
        forwardSteps: [{ type: 'rename', from: 'name', to: 'title' }],
        inverseSteps: [{ type: 'rename', from: 'title', to: 'name' }],
        isInvertible,
      },
    },
  };
};

/** A record of the API at a schema version. */
const createRecord = (
  data: Record<string, unknown>,
  schemaVersion: number
): DatabaseRecordAPI =>
  ({
    _id: 'record-1',
    table: 'post',
    data,
    sourceLocale: 'en',
    schemaVersion,
    schemaValid: true,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  }) as DatabaseRecordAPI;

describe('schema versions', () => {
  it('serves the current shape, converting records not migrated yet', () => {
    const served = resolveServedSchema(createTable(), 'sha256:v2');

    expect(
      toServedRecord(served, createRecord({ name: 'Old' }, 1), false).data
    ).toEqual({ title: 'Old' });
    expect(
      toServedRecord(served, createRecord({ title: 'New' }, 2), false).data
    ).toEqual({ title: 'New' });
  });

  it('serves version N-1 to the previous application, reads and writes', () => {
    const served = resolveServedSchema(createTable(), 'sha256:v1');

    expect(served.kind).toBe('previous');
    expect(
      toServedRecord(served, createRecord({ title: 'New' }, 2), false).data
    ).toEqual({ name: 'New' });
    expect(toStoredWrite(served, { name: 'Written' }, 'patch')).toEqual({
      title: 'Written',
    });
  });

  it('answers SCHEMA_MISMATCH when version N-1 cannot be served', () => {
    for (const table of [createTable(false), createTable(true, -1)]) {
      try {
        resolveServedSchema(table, 'sha256:v1');
        expect.unreachable();
      } catch (error) {
        expect(isDatabaseError(error, 'SCHEMA_MISMATCH')).toBe(true);
      }
    }
  });

  it('reads the current version without hash or with an unknown one', () => {
    expect(resolveServedSchema(createTable(), undefined).kind).toBe('current');
    expect(resolveServedSchema(createTable(), 'sha256:local').kind).toBe(
      'current'
    );
  });
});
