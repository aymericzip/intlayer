import { beforeEach, describe, expect, it, vi } from 'bun:test';
import type { Locale } from '@intlayer/types/allLocales';
import { Types } from 'mongoose';
import type { DatabaseScope, RecordDocument } from '@/types/database.types';
import type { RecordOperationContext } from './databaseRecord.service';
import { getTestTableContext } from './databaseTestFixtures';
import type { TranslationScope } from './databaseTranslation.service';
import { getAutoFillTarget } from './recordData';
import type { RecordStore } from './recordStore';
import { getRecordTranslationTargets } from './recordTranslationTargets';
import {
  processAutoFill,
  runRecordTranslationJob,
} from './recordTranslationWorker';

const jobState = vi.hoisted(() => ({
  status: 'running',
  updates: [] as Record<string, unknown>[],
  /** Input of the jobs created. */
  inputs: [] as Record<string, unknown>[],
}));

const scopeState = vi.hoisted(() => ({
  createOperationContext: (): unknown => undefined,
}));

vi.mock('./databaseScope', () => ({
  loadScopeContext: async () => scopeState,
}));

const translateMock = vi.hoisted(() => ({
  /** Translation returned for a source value. */
  translate: (value: string, locale: string): string => `${locale}:${value}`,
}));

vi.mock('@schemas/databaseJob.schema', () => ({
  DatabaseJobModel: {
    create: async ({ input }: { input: Record<string, unknown> }) => {
      jobState.inputs.push(input);

      return { toObject: () => ({ _id: new Types.ObjectId() }) };
    },
    findById: () => ({ lean: async () => ({ status: jobState.status }) }),
    updateOne: vi.fn(async (_filter: unknown, update: { $set?: object }) => {
      if (update.$set) jobState.updates.push({ ...update.$set });
    }),
  },
}));

vi.mock('@utils/AI/aiCreditMetering', () => ({
  assertAICreditsAvailable: vi.fn(async () => undefined),
  assertSelfHostedAIConfiguration: vi.fn(),
  chargeAICredits: vi.fn(async () => undefined),
  resolveAICreditMeter: vi.fn(() => null),
}));

vi.mock('@utils/AI/translateDictionaryDB', () => ({
  AbortError: class AbortError extends Error {},
  translateDictionaryDB: vi.fn(
    async (options: {
      content: Record<string, string>;
      targetLocales: string[];
    }) =>
      Object.fromEntries(
        options.targetLocales.map((locale) => [
          locale,
          Object.fromEntries(
            Object.entries(options.content).map(([path, value]) => [
              path,
              translateMock.translate(value, locale),
            ])
          ),
        ])
      )
  ),
}));

vi.mock('./databaseStorage.service', () => ({
  reserveStorage: vi.fn(async () => undefined),
  adjustTableCounters: vi.fn(async () => undefined),
}));

const scope: DatabaseScope = {
  organizationId: new Types.ObjectId(),
  projectId: new Types.ObjectId(),
  environmentId: null,
};

/** A stored `post` record, with its title in English only. */
const createPost = (
  title: Record<string, string>,
  translations: RecordDocument['translations'] = {}
): RecordDocument => ({
  _id: new Types.ObjectId(),
  projectId: scope.projectId,
  environmentId: null,
  table: 'post',
  variantOf: null,
  data: { title, slug: 'post', views: 0 },
  sourceLocale: 'en' as Locale,
  translations: {
    title: {
      en: { status: 'source', sourceHash: 'sha256:a', updatedAt: '' },
    },
    ...translations,
  },
  schemaVersion: 1,
  schemaValid: true,
  sizeBytes: 100,
  createdAt: new Date(),
  updatedAt: new Date('2026-01-01T00:00:00.000Z'),
});

/** Operation context over records kept in memory. */
const createOperationContext = (
  records: RecordDocument[],
  storeOverrides: Partial<RecordStore> = {}
): RecordOperationContext => {
  const operationContext = {
    store: {
      scope,
      withTransaction: async (
        work: (transactionStore: RecordStore) => Promise<unknown>
      ) => work(operationContext.store),
      replaceUniqueKeys: async () => undefined,
      iterateRecords: async function* () {
        yield* records;
      },
      findRecord: async (_table: string, recordId: Types.ObjectId) =>
        records.find((record) => record._id.equals(recordId)) ?? null,
      replaceRecordFields: async (
        _table: string,
        recordId: Types.ObjectId,
        expectedUpdatedAt: Date,
        fields: Partial<RecordDocument>
      ) => {
        const index = records.findIndex((record) =>
          record._id.equals(recordId)
        );
        const record = records[index];

        if (
          !record ||
          record.updatedAt.getTime() !== expectedUpdatedAt.getTime()
        )
          return false;

        records[index] = { ...record, ...fields };

        return true;
      },
      ...storeOverrides,
    },
    getTable: async () => getTestTableContext('post'),
    actor: { kind: 'user', id: 'user-1' },
    storageLimitBytes: null,
  } as unknown as RecordOperationContext;

  return operationContext;
};

/** Translation scope of the `title` field of `post`. */
const createTranslationScope = (locales: Locale[]): TranslationScope => ({
  context: getTestTableContext('post'),
  fields: ['title'],
  targetLocales: locales,
  filter: {},
});

/** Runs a job over records. */
const runJob = (
  records: RecordDocument[],
  locales: Locale[],
  storeOverrides?: Partial<RecordStore>
) =>
  runRecordTranslationJob({
    jobId: new Types.ObjectId(),
    operationContext: createOperationContext(records, storeOverrides),
    translationScope: createTranslationScope(locales),
    overwriteManual: false,
    mode: 'complete',
    aiConfig: {} as never,
    creditMeter: null,
  });

beforeEach(() => {
  jobState.status = 'running';
  jobState.updates = [];
  jobState.inputs = [];
  translateMock.translate = (value, locale) => `${locale}:${value}`;
});

describe('getRecordTranslationTargets', () => {
  it('selects missing, pending and failed locales, never manual ones', () => {
    const targets = getRecordTranslationTargets({
      record: {
        data: { title: { en: 'Hello', fr: 'Salut', es: 'Hola', de: 'Hallo' } },
        sourceLocale: 'en' as Locale,
        translations: {
          title: {
            fr: { status: 'manual', updatedAt: '' },
            es: { status: 'failed', updatedAt: '' },
            de: { status: 'stale', updatedAt: '' },
          },
        },
      },
      paths: ['title'],
      locales: ['en', 'fr', 'es', 'de', 'it'] as Locale[],
    });

    expect(targets.map((target) => target.locale)).toEqual(['es', 'it']);
    expect(targets.find((target) => target.locale === 'it')?.isMissing).toBe(
      true
    );
  });

  it('includes values written by hand with overwriteManual', () => {
    const targets = getRecordTranslationTargets({
      record: {
        data: { title: { en: 'Hello', fr: 'Salut' } },
        sourceLocale: 'en' as Locale,
        translations: { title: { fr: { status: 'manual', updatedAt: '' } } },
      },
      paths: ['title'],
      locales: ['fr'] as Locale[],
      overwriteManual: true,
    });

    expect(targets).toHaveLength(1);
  });
});

describe('getAutoFillTarget', () => {
  it('is off when the table does not declare autoFill', () => {
    expect(
      getAutoFillTarget(getTestTableContext('post'), 'title').enabled
    ).toBe(false);
  });

  it('follows the options of the table', () => {
    const context = getTestTableContext('post');
    const autoFillContext = {
      ...context,
      definition: {
        ...context.definition,
        options: {
          ...context.definition.options,
          autoFill: { locales: ['fr'] as Locale[], overwriteManual: true },
        },
      },
    };

    expect(getAutoFillTarget(autoFillContext, 'title')).toEqual({
      enabled: true,
      locales: ['fr'],
      overwriteManual: true,
    });
  });
});

describe('processAutoFill', () => {
  it('fills the locales of the table options only', async () => {
    const context = getTestTableContext('post');
    const runAutoFill = async (locales: string[]) => {
      scopeState.createOperationContext = () => ({
        ...createOperationContext([createPost({ en: 'Hello' })], {
          findRecord: async () => null,
        }),
        getTable: async () => ({
          ...context,
          definition: {
            ...context.definition,
            options: { ...context.definition.options, autoFill: { locales } },
          },
        }),
      });
      // The job is not run: only what it asks for matters
      jobState.status = 'cancelled';
      jobState.inputs = [];

      await processAutoFill({
        kind: 'autoFill',
        projectId: scope.projectId.toHexString(),
        environmentId: null,
        table: 'post',
        requestedById: 'user-1',
      });

      return jobState.inputs.map((input) => input.locales);
    };

    expect(await runAutoFill(['fr'])).toEqual([['fr']]);
    // None of them is a locale of the project anymore
    expect(await runAutoFill(['de'])).toEqual([]);
  });
});

describe('runRecordTranslationJob', () => {
  it('writes the translations with the auto status and ends the job', async () => {
    const records = [createPost({ en: 'Hello' })];

    await runJob(records, ['fr', 'es'] as Locale[]);

    expect(records[0]?.data.title).toEqual({
      en: 'Hello',
      fr: 'fr:Hello',
      es: 'es:Hello',
    });
    expect(records[0]?.translations.title?.fr).toMatchObject({
      status: 'auto',
      sourceHash: 'sha256:a',
    });
    expect(records[0]?.updatedBy).toEqual({ kind: 'autoFill', id: 'user-1' });
    expect(jobState.updates.at(-1)).toEqual({ status: 'done' });
    expect(jobState.updates).toContainEqual(
      expect.objectContaining({ processed: 2, total: 2 })
    );
  });

  it('marks a translation refused by the field schema as failed', async () => {
    translateMock.translate = (value, locale) =>
      locale === 'fr' ? `${value} beaucoup trop long pour le titre` : value;
    const records = [createPost({ en: 'Hello' })];

    await runJob(records, ['fr', 'es'] as Locale[]);

    expect(records[0]?.data.title).toEqual({ en: 'Hello', es: 'Hello' });
    expect(records[0]?.translations.title?.fr).toMatchObject({
      status: 'failed',
      reason: 'VALIDATION_FAILED',
    });
    expect(jobState.updates).toContainEqual(
      expect.objectContaining({
        failures: [
          expect.objectContaining({
            locale: 'fr',
            reason: 'VALIDATION_FAILED',
          }),
        ],
      })
    );
  });

  it('registers unique values, and fails only the locale holding a taken one', async () => {
    const records = [createPost({ en: 'Hello' })];
    const replaceUniqueKeys = vi.fn(async () => {
      if (getAttempt() === 1) {
        throw Object.assign(new Error('E11000'), { code: 11000 });
      }
    });
    const getAttempt = () => replaceUniqueKeys.mock.calls.length;

    await runJob(records, ['fr', 'es'] as Locale[], {
      replaceUniqueKeys,
      findUniqueConflict: async () => ({
        ...scope,
        table: 'post',
        field: 'title',
        locale: 'fr' as Locale,
        value: '["fr:Hello"]',
        recordId: new Types.ObjectId(),
      }),
    });

    expect(replaceUniqueKeys).toHaveBeenCalledTimes(2);
    expect(records[0]?.data.title).toEqual({ en: 'Hello', es: 'es:Hello' });
    expect(records[0]?.translations.title?.fr).toMatchObject({
      status: 'failed',
      reason: 'UNIQUE_CONSTRAINT_FAILED',
    });
  });

  it('keeps the schema state of a record', async () => {
    const records = [
      { ...createPost({ en: 'Hello' }), schemaValid: false, schemaVersion: 0 },
    ];

    await runJob(records, ['fr'] as Locale[]);

    expect(records[0]).toMatchObject({ schemaValid: false, schemaVersion: 0 });
    expect(records[0]?.data.title).toHaveProperty('fr');
  });

  it('stops when the job is cancelled', async () => {
    jobState.status = 'cancelled';
    const records = [createPost({ en: 'Hello' })];

    await runJob(records, ['fr'] as Locale[]);

    expect(records[0]?.data.title).toEqual({ en: 'Hello' });
  });
});
