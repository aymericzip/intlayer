import { beforeEach, describe, expect, it, vi } from 'bun:test';
import type { Locale } from '@intlayer/types/allLocales';
import { Types } from 'mongoose';
import type {
  DatabaseMigrationDocument,
  DatabaseScope,
  RecordDocument,
} from '@/types/database.types';
import { postTable, testLocales } from './databaseTestFixtures';

const state = vi.hoisted(() => ({
  migrations: [] as Record<string, unknown>[],
  records: [] as Record<string, unknown>[],
  tableStatus: 'migrating',
  /** Holder of each `unique` value. */
  uniqueValues: new Map<string, string>(),
  /** Runs after each record written. */
  onRecordWritten: undefined as (() => void) | undefined,
}));

/** Applies a `$set` to the migrations matching an id list and a status. */
const updateMigrations = (
  filter: { _id?: { $in: Types.ObjectId[] }; status?: unknown },
  update: { $set?: Record<string, unknown> }
) => {
  const ids = filter._id?.$in.map(String) ?? [];
  const statuses =
    typeof filter.status === 'string'
      ? [filter.status]
      : ((filter.status as { $in?: string[] } | undefined)?.$in ?? null);
  let matchedCount = 0;

  for (const migration of state.migrations) {
    if (ids.length && !ids.includes(String(migration._id))) continue;
    if (statuses && !statuses.includes(migration.status as string)) continue;

    matchedCount += 1;
    Object.assign(migration, update.$set);
  }

  return { matchedCount };
};

vi.mock('@schemas/databaseJob.schema', () => ({
  DatabaseMigrationModel: {
    find: () => ({
      sort: () => ({
        lean: async () =>
          state.migrations.filter((migration) =>
            ['pending', 'running', 'paused'].includes(
              migration.status as string
            )
          ),
      }),
      lean: async () => [],
    }),
    updateMany: vi.fn(async (filter, update) =>
      updateMigrations(filter, update)
    ),
    updateOne: vi.fn(async () => ({ matchedCount: 1 })),
    countDocuments: async () =>
      state.migrations.filter((migration) =>
        ['pending', 'running', 'paused'].includes(migration.status as string)
      ).length,
    findById: () => ({ lean: async () => state.migrations[0] }),
  },
}));

vi.mock('@schemas/databaseTable.schema', () => ({
  DatabaseTableModel: {
    findOne: () => ({ lean: async () => ({ ...postTable, version: 2 }) }),
    updateOne: vi.fn(async () => {
      state.tableStatus = 'active';
    }),
  },
}));

vi.mock('./databaseStorage.service', () => ({
  reserveStorage: vi.fn(async () => undefined),
  adjustTableCounters: vi.fn(async () => undefined),
}));

vi.mock('./recordStore', () => ({
  isDuplicateKeyError: (error: { code?: number }) => error.code === 11000,
  createRecordStore: () => ({
    replaceUniqueKeys: async (
      _table: string,
      recordId: Types.ObjectId,
      keys: { value: string }[]
    ) => {
      for (const { value } of keys) {
        const holderId = state.uniqueValues.get(value);

        if (holderId && holderId !== String(recordId)) {
          throw Object.assign(new Error('E11000'), { code: 11000 });
        }
        state.uniqueValues.set(value, String(recordId));
      }
    },
    countRecords: async () => state.records.length,
    iterateRecords: async function* () {
      yield* state.records;
    },
    replaceRecordFields: async (
      _table: string,
      recordId: Types.ObjectId,
      _expectedUpdatedAt: Date,
      fields: Record<string, unknown>
    ) => {
      const record = state.records.find((candidate) =>
        (candidate._id as Types.ObjectId).equals(recordId)
      );

      if (record) Object.assign(record, fields);
      state.onRecordWritten?.();

      return true;
    },
    markSchemaValidity: async (
      _table: string,
      recordIds: Types.ObjectId[],
      schemaValid: boolean
    ) => {
      for (const record of state.records) {
        if (
          recordIds.some((recordId) =>
            recordId.equals(record._id as Types.ObjectId)
          )
        ) {
          record.schemaValid = schemaValid;
        }
      }
    },
  }),
}));

const { runTableMigrations } = await import('./databaseMigration.service');

const scope: DatabaseScope = {
  organizationId: new Types.ObjectId(),
  projectId: new Types.ObjectId(),
  environmentId: null,
};

/** A `post` whose title was a plain string before the migration. */
const createRecord = (title: unknown): RecordDocument =>
  ({
    _id: new Types.ObjectId(),
    table: 'post',
    variantOf: null,
    data: { name: title, slug: 'post', views: 0 },
    sourceLocale: 'en' as Locale,
    translations: {},
    schemaVersion: 1,
    schemaValid: true,
    sizeBytes: 100,
    updatedAt: new Date(),
  }) as unknown as RecordDocument;

/** A pending migration of `post`. */
const createMigration = (
  steps: DatabaseMigrationDocument['steps']
): Record<string, unknown> => ({
  _id: new Types.ObjectId(),
  table: 'post',
  migrationId: '20261215_post_title',
  status: 'pending',
  steps,
  processed: 0,
  failures: [],
  lastRecordId: null,
});

beforeEach(() => {
  state.tableStatus = 'migrating';
  state.records = [];
  state.migrations = [];
  state.onRecordWritten = undefined;
  state.uniqueValues.clear();
});

describe('runTableMigrations', () => {
  it('chains the steps, writes the records and reopens the table', async () => {
    state.records = [createRecord('Hello')];
    state.migrations = [
      createMigration([{ type: 'rename', from: 'name', to: 'title' }]),
      createMigration([{ type: 'toTranslatable', field: 'title' }]),
    ];

    await runTableMigrations(scope, 'post', testLocales);

    expect(state.records[0]?.data).toEqual({
      title: { en: 'Hello' },
      slug: 'post',
      views: 0,
    });
    expect(state.records[0]?.schemaVersion).toBe(2);
    expect(state.records[0]?.schemaValid).toBe(true);
    expect(
      state.migrations.every((migration) => migration.status === 'done')
    ).toBe(true);
    expect(state.tableStatus).toBe('active');
  });

  it('keeps a record failing the new schema and marks it invalid', async () => {
    state.records = [createRecord('A title far too long for the schema')];
    state.migrations = [
      createMigration([
        { type: 'rename', from: 'name', to: 'title' },
        { type: 'toTranslatable', field: 'title' },
      ]),
    ];

    await runTableMigrations(scope, 'post', testLocales);

    expect(state.records[0]?.schemaValid).toBe(false);
    expect(state.migrations[0]?.failures).toEqual([
      expect.objectContaining({ table: 'post' }),
    ]);
  });

  it('saves its progress when paused', async () => {
    state.records = [createRecord('Hello')];
    state.migrations = [
      createMigration([{ type: 'rename', from: 'name', to: 'title' }]),
    ];
    state.onRecordWritten = () => {
      for (const migration of state.migrations) migration.status = 'paused';
    };

    await runTableMigrations(scope, 'post', testLocales);

    expect(state.migrations[0]).toMatchObject({
      status: 'paused',
      processed: 1,
      lastRecordId: state.records[0]?._id,
    });
  });

  it('does not migrate twice a record of an interrupted run', async () => {
    state.records = [
      { ...createRecord('Hello'), schemaVersion: 2 },
      createRecord('World'),
    ];
    state.migrations = [
      {
        ...createMigration([{ type: 'wrap', field: 'name', into: 'text' }]),
        fromVersion: 1,
      },
    ];

    await runTableMigrations(scope, 'post', testLocales);

    expect(state.records.map((record) => record.data)).toEqual([
      expect.objectContaining({ name: 'Hello' }),
      expect.objectContaining({ name: { text: 'World' } }),
    ]);
  });

  it('marks a record that became too large as failed and goes on', async () => {
    state.records = [createRecord('x'.repeat(1_100_000)), createRecord('Hi')];
    state.migrations = [
      createMigration([{ type: 'rename', from: 'name', to: 'title' }]),
    ];

    await runTableMigrations(scope, 'post', testLocales);

    expect(state.records[0]?.data).toHaveProperty('name');
    expect(state.records[0]?.schemaValid).toBe(false);
    expect(state.records[1]?.data).toHaveProperty('title', 'Hi');
    expect(state.migrations[0]?.status).toBe('done');
  });

  it('marks a record whose unique value is held by another one', async () => {
    state.records = [createRecord('Hello'), createRecord('World')];
    state.migrations = [
      createMigration([
        { type: 'rename', from: 'name', to: 'title' },
        { type: 'toTranslatable', field: 'title' },
      ]),
    ];

    await runTableMigrations(scope, 'post', testLocales);

    expect(state.records.map((record) => record.schemaValid)).toEqual([
      true,
      false,
    ]);
    expect(state.migrations[0]?.failures).toEqual([
      expect.objectContaining({ reason: 'UNIQUE_CONSTRAINT_FAILED' }),
    ]);
  });

  it('does not run a paused migration', async () => {
    state.records = [createRecord('Hello')];
    state.migrations = [
      {
        ...createMigration([{ type: 'drop', field: 'name' }]),
        status: 'paused',
      },
    ];

    await runTableMigrations(scope, 'post', testLocales);

    expect(state.records[0]?.data).toHaveProperty('name', 'Hello');
  });
});

describe('revertMigration', () => {
  /** An applied migration of `post`. */
  const appliedMigration = (
    steps: DatabaseMigrationDocument['steps'],
    kind: 'steps' | 'function' = 'steps'
  ) =>
    ({
      ...createMigration(steps),
      status: 'done',
      kind,
      fromVersion: 1,
      toVersion: 2,
    }) as unknown as DatabaseMigrationDocument;

  /** Error raised by a revert. */
  const revertError = async (
    migration: DatabaseMigrationDocument,
    isProduction = false
  ) => {
    const { revertMigration } = await import('./databaseMigration.service');

    return revertMigration({
      scope,
      migration,
      isProduction,
      actor: { kind: 'user', id: 'user-1' },
    }).catch((error: { code?: string; message?: string }) => error);
  };

  it('is refused in production', async () => {
    const error = await revertError(
      appliedMigration([{ type: 'rename', from: 'name', to: 'title' }]),
      true
    );

    expect(error).toMatchObject({ code: 'PERMISSION_DENIED' });
  });

  it('is refused for a step that loses data or a function', async () => {
    expect(
      await revertError(appliedMigration([{ type: 'drop', field: 'name' }]))
    ).toMatchObject({ code: 'INVALID_ARGUMENTS' });
    expect(await revertError(appliedMigration([], 'function'))).toMatchObject({
      code: 'INVALID_ARGUMENTS',
    });
  });
});
