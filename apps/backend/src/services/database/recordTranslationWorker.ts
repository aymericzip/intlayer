import { type AIConfig, getAIConfig } from '@intlayer/ai';
import {
  DatabaseError,
  getAtPath,
  isDatabaseError,
  isPlainObject,
  type PlainObject,
  type RecordTranslations,
  setAtPath,
} from '@intlayer/db/core';
import type { Locale } from '@intlayer/types/allLocales';
import { logger } from '@logger';
import { DatabaseJobModel } from '@schemas/databaseJob.schema';
import { getUserById } from '@services/user.service';
import {
  type AICreditMeter,
  assertAICreditsAvailable,
  assertSelfHostedAIConfiguration,
  chargeAICredits,
  type ResolveAICreditMeterParams,
  resolveAICreditMeter,
} from '@utils/AI/aiCreditMetering';
import { getProjectAIOptions } from '@utils/AI/getProjectAIOptions';
import {
  AbortError,
  translateDictionaryDB,
} from '@utils/AI/translateDictionaryDB';
import { AppError, GenericError } from '@utils/errors';
import type { Types } from 'mongoose';
import type {
  DatabaseActor,
  DatabaseJobDocument,
  DatabaseTranslationJobInput,
  DatabaseJobStatus,
  DatabaseRecordFailure,
  RecordDocument,
} from '@/types/database.types';
import type { Project, ProjectAPI } from '@/types/project.types';
import {
  type RecordOperationContext,
  updateStoredRecord,
} from './databaseRecord.service';
import { loadScopeContext } from './databaseScope';
import {
  estimateTranslation,
  getTranslationScope,
  type TranslationScope,
} from './databaseTranslation.service';
import { type DatabaseWork, enqueueDatabaseWork } from './databaseWorkQueue';
import { getAutoFillLocales, hashSourceValue } from './recordData';
import {
  getRecordTranslationTargets,
  type RecordTranslationTarget,
} from './recordTranslationTargets';
import { getScopeKey } from './scopeFilter';
import { type TableContext, toWireValue } from './tableContext';

/** Inputs of {@link runRecordTranslationJob}. */
export type RecordTranslationJobInput = {
  jobId: Types.ObjectId;
  operationContext: RecordOperationContext;
  translationScope: TranslationScope;
  overwriteManual: boolean;
  mode: 'complete' | 'review';
  aiConfig: AIConfig;
  creditMeter: AICreditMeter | null;
};

/** Translated value of one target, or why it failed. */
type TargetResult = RecordTranslationTarget &
  ({ value: string } | { failureReason: string });

/** Interval between two checks of a paused job. */
const PAUSE_POLL_INTERVAL_MS = 2_000;

/** Attempts to write the result of a record modified in the meantime. */
const MAX_WRITE_ATTEMPTS = 3;

/** Most failures kept on a job. */
const MAX_JOB_FAILURES = 100;

/** Error codes that stop the whole job instead of one record. */
const JOB_STOPPING_ERRORS = new Set([
  'AI_CREDITS_EXHAUSTED',
  'PLAN_STORAGE_LIMIT_REACHED',
]);

const sleep = (milliseconds: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, milliseconds));

/** Code of an `AppError` or a `DatabaseError`, `undefined` otherwise. */
const getErrorCode = (error: unknown): string | undefined => {
  if (error instanceof AppError) return error.errorKey;

  return isDatabaseError(error) ? error.code : undefined;
};

/** Instructions given to the AI: table and field descriptions (spec §7.5). */
const describeTable = (context: TableContext, paths: string[]): string => {
  const lines = [
    `Records of the table "${context.definition.name}".`,
    context.definition.description ?? '',
  ];

  for (const path of paths) {
    const field = context.analysis.fieldsByPath.get(path);
    const format = field?.translatable?.format;
    const description = field?.schema.description;
    const maxLength = field?.schema.maxLength;
    const details = [
      format && format !== 'text' ? `${format} content` : '',
      description ?? '',
      typeof maxLength === 'number' ? `at most ${maxLength} characters` : '',
    ].filter(Boolean);

    if (details.length) lines.push(`- "${path}": ${details.join('; ')}.`);
  }

  return lines.filter(Boolean).join('\n');
};

/**
 * Translates the targets of one record, locale by locale. Stops the job on
 * cancellation, exhausted credits or a missing AI configuration.
 */
const translateRecordTargets = async (
  input: RecordTranslationJobInput,
  record: RecordDocument,
  targets: RecordTranslationTarget[],
  waitWhileRunnable: () => Promise<boolean>
): Promise<TargetResult[]> => {
  const { aiConfig, creditMeter, mode, translationScope } = input;
  const targetsByLocale = new Map<Locale, RecordTranslationTarget[]>();

  for (const target of targets) {
    targetsByLocale.set(target.locale, [
      ...(targetsByLocale.get(target.locale) ?? []),
      target,
    ]);
  }

  const results: TargetResult[] = [];

  for (const [locale, localeTargets] of targetsByLocale) {
    const content = Object.fromEntries(
      localeTargets.map((target) => [target.path, target.sourceValue])
    );

    try {
      const translated = await translateDictionaryDB({
        content,
        sourceLocale: record.sourceLocale,
        targetLocales: [locale],
        aiConfig,
        mode,
        dictionaryDescription: describeTable(
          translationScope.context,
          localeTargets.map((target) => target.path)
        ),
        shouldStop: async () => !(await waitWhileRunnable()),
        onChunkStart: () => assertAICreditsAvailable(creditMeter),
        onTokensUsed: (tokens) =>
          chargeAICredits(creditMeter, tokens, aiConfig),
      });
      const translatedContent = translated[locale];

      for (const target of localeTargets) {
        const value = isPlainObject(translatedContent)
          ? translatedContent[target.path]
          : undefined;

        results.push(
          typeof value === 'string' && value !== ''
            ? { ...target, value }
            : { ...target, failureReason: 'INVALID_AI_OUTPUT' }
        );
      }
    } catch (error) {
      const errorCode = getErrorCode(error);

      if (error instanceof AbortError) throw error;
      if (errorCode && JOB_STOPPING_ERRORS.has(errorCode)) throw error;

      logger.warn('Database record translation failed', {
        recordId: record._id.toHexString(),
        locale,
        error,
      });

      for (const target of localeTargets) {
        results.push({
          ...target,
          failureReason: errorCode ?? 'TRANSLATION_FAILED',
        });
      }
    }
  }

  return results;
};

/** Locales of the paths a validation issue points at (`title.fr`). */
const getInvalidTargets = (
  context: TableContext,
  data: PlainObject,
  results: TargetResult[]
): Set<string> => {
  const validation = context.validator.safeParse(toWireValue(data));

  if (validation.success) return new Set();

  const issuePaths = validation.error.issues.map((issue) =>
    issue.path.map(String).join('.')
  );

  return new Set(
    results
      .map((result) => `${result.path}.${result.locale}`)
      .filter((key) =>
        issuePaths.some(
          (issuePath) => issuePath === key || issuePath.startsWith(`${key}.`)
        )
      )
  );
};

/** Result of a target whose value is refused. */
const toFailedResult = (
  { path, locale, sourceValue, isMissing }: TargetResult,
  failureReason: string
): TargetResult => ({ path, locale, sourceValue, isMissing, failureReason });

/** Whether a refused write is due to the value of this result. */
const isRefusedResult = (
  result: TargetResult,
  { code, details }: DatabaseError
): boolean =>
  'value' in result &&
  (code !== 'UNIQUE_CONSTRAINT_FAILED' ||
    (result.locale === details.locale &&
      String(details.field).split(',').includes(result.path)));

/** Content and translation states of a record once the results are applied. */
const applyResults = (
  context: TableContext,
  current: RecordDocument,
  results: TargetResult[],
  overwriteManual: boolean,
  now: string
): {
  data: PlainObject;
  translations: RecordTranslations;
  written: number;
  failures: TargetResult[];
} => {
  let data = current.data;
  const translations: RecordTranslations = { ...current.translations };
  const appliedResults: TargetResult[] = [];

  for (const result of results) {
    const values = getAtPath(data, result.path);

    // The source changed since the job read it: a newer job takes over
    if (
      !isPlainObject(values) ||
      values[current.sourceLocale] !== result.sourceValue
    ) {
      continue;
    }

    const fieldTranslations = translations[result.path] ?? {};
    const currentStatus = fieldTranslations[result.locale]?.status;

    // Written by hand in the meantime
    if (
      currentStatus === 'source' ||
      (currentStatus === 'manual' && !overwriteManual && !result.isMissing)
    ) {
      continue;
    }

    const sourceHash =
      fieldTranslations[current.sourceLocale]?.sourceHash ??
      hashSourceValue(result.sourceValue);

    if ('value' in result) {
      data = setAtPath(data, result.path, {
        ...values,
        [result.locale]: result.value,
      });
    }

    translations[result.path] = {
      ...fieldTranslations,
      [result.locale]:
        'value' in result
          ? { status: 'auto', sourceHash, updatedAt: now }
          : {
              ...fieldTranslations[result.locale],
              status: 'failed',
              updatedAt: now,
              reason: result.failureReason,
            },
    };
    appliedResults.push(result);
  }

  // Values refused by the field schema (`max`…) are not written
  const invalidTargets = getInvalidTargets(context, data, appliedResults);
  const failures = appliedResults.filter((result) => !('value' in result));

  for (const result of appliedResults) {
    const key = `${result.path}.${result.locale}`;

    if (!('value' in result) || !invalidTargets.has(key)) continue;

    const previousValues = getAtPath(current.data, result.path);
    const writtenValues = getAtPath(data, result.path);
    const previousLocaleValue = isPlainObject(previousValues)
      ? previousValues[result.locale]
      : undefined;
    const restoredValues: PlainObject = Object.fromEntries(
      Object.entries(isPlainObject(writtenValues) ? writtenValues : {})
        .filter(([locale]) => locale !== result.locale)
        .concat(
          previousLocaleValue === undefined
            ? []
            : [[result.locale, previousLocaleValue]]
        )
    );

    data = setAtPath(data, result.path, restoredValues);
    translations[result.path] = {
      ...translations[result.path],
      [result.locale]: {
        status: 'failed',
        updatedAt: now,
        reason: 'VALIDATION_FAILED',
      },
    };
    failures.push(toFailedResult(result, 'VALIDATION_FAILED'));
  }

  return {
    data,
    translations,
    written: appliedResults.length - failures.length,
    failures,
  };
};

/**
 * Whether a record was migrated since the job read its table: the values of
 * the job belong to the previous schema.
 */
const isMigratedAfter = (
  record: RecordDocument,
  context: TableContext
): boolean => record.schemaVersion > context.document.version;

/**
 * Writes the translations of a record: only when its source did not change
 * since the job read it (spec §7.5), retried when another write landed in the
 * meantime.
 *
 * @returns Values written and values that failed.
 */
const writeRecordResults = async (
  input: RecordTranslationJobInput,
  recordId: Types.ObjectId,
  results: TargetResult[],
  actor: DatabaseActor
): Promise<{ written: number; failures: TargetResult[] }> => {
  const { operationContext, translationScope, overwriteManual } = input;
  const { store } = operationContext;
  const { context } = translationScope;
  let writtenResults = results;
  let failureReason = 'RECORD_MODIFIED';
  let attempt = 0;

  while (attempt < MAX_WRITE_ATTEMPTS) {
    const current = await store.findRecord(context.definition.name, recordId);

    if (!current) return { written: 0, failures: [] };

    if (isMigratedAfter(current, context)) {
      failureReason = 'TABLE_MIGRATING';
      break;
    }

    const { data, translations, written, failures } = applyResults(
      context,
      current,
      writtenResults,
      overwriteManual,
      new Date().toISOString()
    );

    if (written === 0 && failures.length === 0) {
      return { written: 0, failures: [] };
    }

    try {
      await store.withTransaction((transactionStore) =>
        updateStoredRecord(
          { ...operationContext, store: transactionStore, actor },
          context,
          current,
          { data, translations, sourceLocale: current.sourceLocale },
          // Only the translated values were checked, not the whole record
          { keepsSchemaState: true }
        )
      );

      return { written, failures };
    } catch (error) {
      if (!isDatabaseError(error)) throw error;

      if (error.code === 'RECORD_MODIFIED') {
        attempt += 1;
        continue;
      }

      // Values refused (unique value held, record too large) are marked failed
      const refusedResults = writtenResults.filter((result) =>
        isRefusedResult(result, error)
      );

      // The record itself is refused: nothing can be written on it
      if (refusedResults.length === 0) {
        failureReason = error.code;
        break;
      }

      writtenResults = writtenResults.map((result) =>
        refusedResults.includes(result)
          ? toFailedResult(result, error.code)
          : result
      );
    }
  }

  return {
    written: 0,
    failures: results.map((result) => toFailedResult(result, failureReason)),
  };
};

/** Failure entry of a job, for one target. */
const toJobFailure = (
  table: string,
  recordId: Types.ObjectId,
  result: TargetResult
): DatabaseRecordFailure => ({
  recordId: recordId.toHexString(),
  table,
  locale: result.locale,
  reason: 'failureReason' in result ? result.failureReason : 'UNKNOWN',
});

/**
 * Runs a translation job of records (spec §7.5): translates the missing
 * values of each record with the AI, writes them with the `auto` status and
 * reports the progress per locale on the job. Pause and cancel come from the
 * job status, set by the CMS. Never throws: the outcome is stored on the job.
 *
 * @param input - Job, scope, AI configuration and credit meter.
 */
export const runRecordTranslationJob = async (
  input: RecordTranslationJobInput
): Promise<void> => {
  const { jobId, operationContext, translationScope, overwriteManual } = input;
  const { context, fields, targetLocales, filter } = translationScope;
  const table = context.definition.name;
  const actor: DatabaseActor = {
    kind: 'autoFill',
    id: operationContext.actor.id,
  };
  const failures: DatabaseRecordFailure[] = [];
  const progressByLocale: Record<string, { processed: number; total: number }> =
    {};
  let processed = 0;
  let total = 0;
  let finalStatus: DatabaseJobStatus = 'done';

  /** Waits while the job is paused; `false` once it is cancelled. */
  const waitWhileRunnable = async (): Promise<boolean> => {
    for (;;) {
      const job = await DatabaseJobModel.findById(jobId, { status: 1 }).lean();
      const status = job?.status;

      if (!status || status === 'cancelled') return false;
      if (status !== 'paused') return true;

      await sleep(PAUSE_POLL_INTERVAL_MS);
      // Heartbeat: a paused job is not taken for an interrupted one
      await DatabaseJobModel.updateOne(
        { _id: jobId, status: 'paused' },
        { $currentDate: { updatedAt: true } }
      );
    }
  };

  /**
   * Stores the progress. While running, the status only moves from `queued`
   * to `running`: a pause or a cancel set by the CMS is kept.
   */
  const saveProgress = async (status: DatabaseJobStatus = 'running') => {
    const isFinal = status !== 'running';

    await DatabaseJobModel.updateOne(
      isFinal ? { _id: jobId } : { _id: jobId, status: { $ne: 'cancelled' } },
      {
        $set: {
          processed,
          total,
          progressByLocale,
          failures: failures.slice(0, MAX_JOB_FAILURES),
        },
      }
    );
    await DatabaseJobModel.updateOne(
      isFinal
        ? { _id: jobId, status: { $ne: 'cancelled' } }
        : { _id: jobId, status: 'queued' },
      { $set: { status } }
    );
  };

  try {
    // Totals first, so the CMS shows the whole job from the start
    for await (const record of operationContext.store.iterateRecords(
      table,
      filter
    )) {
      for (const target of getRecordTranslationTargets({
        record,
        paths: fields,
        locales: targetLocales,
        overwriteManual,
      })) {
        total += 1;
        const localeProgress = progressByLocale[target.locale] ?? {
          processed: 0,
          total: 0,
        };

        localeProgress.total += 1;
        progressByLocale[target.locale] = localeProgress;
      }
    }

    await saveProgress();

    for await (const record of operationContext.store.iterateRecords(
      table,
      filter
    )) {
      const targets = getRecordTranslationTargets({
        record,
        paths: fields,
        locales: targetLocales,
        overwriteManual,
      });

      if (targets.length === 0) continue;

      // Every other record follows: no AI credit is spent on them
      if (isMigratedAfter(record, input.translationScope.context)) {
        throw new DatabaseError(
          'TABLE_MIGRATING',
          { table },
          `Table "${table}" was migrated during the translation: start it again.`
        );
      }

      if (!(await waitWhileRunnable())) {
        finalStatus = 'cancelled';
        break;
      }

      const results = await translateRecordTargets(
        input,
        record,
        targets,
        waitWhileRunnable
      );
      const outcome = await writeRecordResults(
        input,
        record._id,
        results,
        actor
      );

      failures.push(
        ...outcome.failures.map((result) =>
          toJobFailure(table, record._id, result)
        )
      );

      for (const target of targets) {
        const localeProgress = progressByLocale[target.locale];

        processed += 1;
        if (localeProgress) localeProgress.processed += 1;
      }

      await saveProgress();
    }
  } catch (error) {
    const errorCode = getErrorCode(error);

    if (error instanceof AbortError) {
      finalStatus = 'cancelled';
    } else {
      finalStatus = 'failed';
      failures.unshift({
        table,
        reason: errorCode ?? 'TRANSLATION_FAILED',
      });

      if (!errorCode) {
        logger.error('Database translation job failed', {
          jobId: jobId.toHexString(),
          error,
        });
      }
    }
  }

  if (
    finalStatus === 'done' &&
    failures.length > 0 &&
    failures.length >= processed &&
    processed > 0
  ) {
    finalStatus = 'failed';
  }

  await saveProgress(finalStatus);
};

/** Auto-fill options of a table, in their explicit form. */
const getTableAutoFillMode = (context: TableContext): 'complete' | 'review' => {
  const autoFill = context.definition.options.autoFill;

  return typeof autoFill === 'object' && autoFill.mode === 'review'
    ? 'review'
    : 'complete';
};

/** Who pays for a translation: its project, organization and member. */
export type TranslationRequester = {
  project: Project | ProjectAPI;
  user: ResolveAICreditMeterParams['user'];
  organization: ResolveAICreditMeterParams['organization'];
  /** `clientId` of the access key that requested the translation. */
  accessKeyId?: string;
};

/**
 * AI configuration and credit meter of a translation (spec §7.5).
 *
 * @throws GenericError `AI_CONFIGURATION_REQUIRED`, `AI_CREDITS_EXHAUSTED`
 * or `AI_ACCESS_DENIED`.
 */
const prepareTranslationAI = async ({
  project,
  user,
  organization,
  accessKeyId,
}: TranslationRequester): Promise<{
  aiConfig: AIConfig;
  creditMeter: AICreditMeter | null;
}> => {
  const projectAIOptions = await getProjectAIOptions(project);
  const aiOptionSources = [projectAIOptions];

  assertSelfHostedAIConfiguration(aiOptionSources);

  const creditMeter = resolveAICreditMeter({
    organization,
    project,
    user,
    accessKeyId,
    feature: 'translation',
    aiOptionSources,
  });

  await assertAICreditsAvailable(creditMeter);

  const aiConfig = await getAIConfig(
    {
      userOptions: {},
      projectOptions: projectAIOptions,
      accessType: ['registered_user', 'apiKey'],
    },
    true
  ).catch(() => undefined);

  if (!aiConfig) throw new GenericError('AI_ACCESS_DENIED');

  return { aiConfig, creditMeter };
};

/** Creates a queued `translate` job with what it covers. */
const createTranslationJob = async (
  operationContext: RecordOperationContext,
  table: string,
  input: DatabaseTranslationJobInput,
  total: number
): Promise<DatabaseJobDocument> => {
  const { scope } = operationContext.store;
  const created = await DatabaseJobModel.create({
    projectId: scope.projectId,
    environmentId: scope.environmentId,
    type: 'translate',
    table,
    status: 'queued',
    processed: 0,
    total,
    input,
    failures: [],
    createdBy: operationContext.actor,
  });

  return created.toObject<DatabaseJobDocument>();
};

/** Ends a job before it ran, with the reason. */
const failJob = (jobId: Types.ObjectId, reason: string) =>
  DatabaseJobModel.updateOne(
    { _id: jobId },
    { $set: { status: 'failed', failures: [{ reason }] } }
  );

/**
 * Runs a `translate` job from what is stored on it (spec §7.5): any backend
 * instance rebuilds the scope, the AI configuration and the credit meter.
 * A job already ended or cancelled is skipped; a running one (its process
 * stopped) resumes, the values already written being skipped.
 *
 * @param jobId - Job of `database_jobs`.
 */
export const processRecordTranslationJob = async (
  jobId: string
): Promise<void> => {
  const job =
    await DatabaseJobModel.findById(jobId).lean<DatabaseJobDocument>();

  if (
    !job?.input ||
    !job.table ||
    (job.status !== 'queued' && job.status !== 'running')
  ) {
    return;
  }

  const scopeContext = await loadScopeContext(job.projectId, job.environmentId);
  const operationContext = scopeContext.createOperationContext(
    job.createdBy ?? { kind: 'autoFill', id: job.input.requestedById }
  );
  let ai: Awaited<ReturnType<typeof prepareTranslationAI>>;
  let translationScope: TranslationScope;

  try {
    translationScope = await getTranslationScope(operationContext, {
      table: job.table,
      ...job.input,
    });
    ai = await prepareTranslationAI({
      project: scopeContext.project,
      user: await getUserById(job.input.requestedById),
      organization: scopeContext.organization,
      accessKeyId:
        job.createdBy?.kind === 'accessKey' ? job.createdBy.id : undefined,
    });
  } catch (error) {
    await failJob(job._id, getErrorCode(error) ?? 'AI_ACCESS_DENIED');
    return;
  }

  await runRecordTranslationJob({
    jobId: job._id,
    operationContext,
    translationScope,
    overwriteManual: job.input.overwriteManual,
    mode: getTableAutoFillMode(translationScope.context),
    ...ai,
  });
};

/** Inputs of {@link startRecordTranslationJob}. */
export type StartRecordTranslationInput = TranslationRequester & {
  operationContext: RecordOperationContext;
  table: string;
  input: DatabaseTranslationJobInput;
  /** Values the job will write, from the estimate. */
  total: number;
};

/**
 * Checks the AI configuration and the credits, then records a `translate`
 * job and queues it (spec §7.4). The request answers with the queued job;
 * the CMS follows it on the events stream.
 *
 * @throws GenericError `AI_CONFIGURATION_REQUIRED`, `AI_CREDITS_EXHAUSTED` or
 * `AI_ACCESS_DENIED` before anything is written.
 */
export const startRecordTranslationJob = async ({
  operationContext,
  table,
  input,
  total,
  ...requester
}: StartRecordTranslationInput): Promise<DatabaseJobDocument> => {
  // Refused in the request rather than in the background
  await prepareTranslationAI(requester);

  const job = await createTranslationJob(operationContext, table, input, total);

  await enqueueDatabaseWork({
    kind: 'translate',
    jobId: job._id.toHexString(),
  });

  return job;
};

/** Delay grouping close writes into one Auto-fill (spec §7.4). */
const AUTO_FILL_DELAY_MS = 3_000;

/** Passes over a table, for the writes that land while Auto-fill runs. */
const MAX_AUTO_FILL_PASSES = 5;

/** Inputs of {@link scheduleAutoFill}. */
export type ScheduleAutoFillInput = {
  operationContext: RecordOperationContext;
  table: string;
  /** Member whose write triggered it: AI credits are metered for them. */
  requestedById: string;
};

/**
 * Queues the Auto-fill of a table after a write, when the table declares
 * `autoFill` (spec §7.4). The written records carry `hasPendingTranslations`:
 * writes within a few seconds produce one piece of work, whatever the
 * backend instance that received them.
 *
 * @param input - Table and author of the write.
 */
export const scheduleAutoFill = async ({
  operationContext,
  table,
  requestedById,
}: ScheduleAutoFillInput): Promise<void> => {
  const context = await operationContext.getTable(table);

  if (!context.definition.options.autoFill) return;

  const { scope } = operationContext.store;
  const projectId = scope.projectId.toHexString();
  const environmentId = scope.environmentId?.toHexString() ?? null;

  await enqueueDatabaseWork(
    { kind: 'autoFill', projectId, environmentId, table, requestedById },
    {
      dedupeKey: `autoFill:${getScopeKey(scope, table)}`,
      delay: AUTO_FILL_DELAY_MS,
    }
  );
};

/**
 * Translates the records of a table waiting for Auto-fill, as `translate`
 * jobs shown in the CMS. Runs again while writes keep adding values, a few
 * passes at most. Without an AI key or credits, the values stay `pending`.
 *
 * @param work - Table and author of the write.
 */
export const processAutoFill = async (
  work: Extract<DatabaseWork, { kind: 'autoFill' }>
): Promise<void> => {
  const scopeContext = await loadScopeContext(
    work.projectId,
    work.environmentId
  );
  const operationContext = scopeContext.createOperationContext({
    kind: 'autoFill',
    id: work.requestedById,
  });
  const locales = getAutoFillLocales(
    await operationContext.getTable(work.table)
  );

  // An empty list would mean every locale of the project
  if (locales.length === 0) return;

  const input: DatabaseTranslationJobInput = {
    locales,
    overwriteManual: false,
    pendingOnly: true,
    // Auto-fill works for the project, whatever locales the author may write
    allowedLocales: null,
    requestedById: work.requestedById,
  };

  for (let pass = 0; pass < MAX_AUTO_FILL_PASSES; pass += 1) {
    const estimate = await estimateTranslation(operationContext, {
      table: work.table,
      ...input,
    });

    if (estimate.valueCount === 0) return;

    const job = await createTranslationJob(
      operationContext,
      work.table,
      input,
      estimate.valueCount
    );

    await processRecordTranslationJob(job._id.toHexString());

    const ended = await DatabaseJobModel.findById(job._id, {
      status: 1,
    }).lean();

    // Stopped by the CMS, the credits or the AI: the next write retries
    if (ended?.status !== 'done') return;
  }
};
