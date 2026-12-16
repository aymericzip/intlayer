'use client';

import type {
  ControlJobParams,
  ControlMigrationParams,
  DestructiveTableConfirmation,
  ExportRecordsQuery,
  GetJobsParams,
  GetMigrationsParams,
  GetRecordQuery,
  ImportRecordsBody,
  InsertRecordsBody,
  RecordQueryBody,
  TableVariantActionBody,
  TableVariantActionParams,
  TranslateRecordsBody,
  UpdateRecordBody,
  UpsertRecordVariantBody,
} from '@intlayer/backend-contract/database';
import {
  keepPreviousData,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useSyncExternalStore,
} from 'react';
import { useSession } from '../useAuth/useSession';
import { useDatabaseAPI } from '../useIntlayerAPI';
import {
  DATABASE_QUERY_KEY,
  isDatabaseEventsConnected,
  subscribeDatabaseEvents,
} from './databaseEvents';
import { type AppQueryOptions, useAppQuery } from './utils';

/**
 * Query key scoped to the session project and environment: switching either
 * one reads fresh data without reloading the page (UI-05).
 *
 * @param parts - Segments identifying the query inside the environment.
 */
const useDatabaseQueryKey = (...parts: unknown[]): unknown[] => {
  const { session } = useSession();

  return [
    DATABASE_QUERY_KEY,
    session?.project?.id ?? null,
    session?.environment?.id ?? null,
    ...parts,
  ];
};

/** Mutation metadata refreshing every database query. */
const invalidateDatabaseQueries = {
  invalidateQueries: [[DATABASE_QUERY_KEY]],
};

/** Statuses of a job or a migration that still moves. */
const ACTIVE_PROGRESS_STATUSES = new Set([
  'queued',
  'pending',
  'running',
  'paused',
]);

/** Refresh interval of a running job while the events stream is down. */
const ACTIVE_PROGRESS_REFRESH_MS = 2000;

/**
 * Follows the database events of the session environment (server-sent
 * events): jobs, migrations and the records they write update in the cache
 * as they change. One stream is shared by every hook.
 *
 * @returns Whether the stream is connected; the hooks poll while it is not.
 */
export const useDatabaseEvents = (): boolean => {
  const { session } = useSession();
  const databaseAPI = useDatabaseAPI();
  const queryClient = useQueryClient();
  const projectId = session?.project?.id ?? null;
  const environmentId = session?.environment?.id ?? null;
  // The stream answers 403 without it, which `EventSource` would retry forever
  const canReadRecords =
    session?.permissions?.includes('databaseRecord:read') ?? false;
  const scope = useMemo(
    () => [DATABASE_QUERY_KEY, projectId, environmentId] as const,
    [projectId, environmentId]
  );

  const subscribe = useCallback(
    (onChange: () => void) => {
      if (!projectId || !canReadRecords || typeof EventSource === 'undefined') {
        return () => {};
      }

      return subscribeDatabaseEvents({
        url: databaseAPI.getEventsURL(),
        scope,
        queryClient,
        onChange,
      });
    },
    [canReadRecords, databaseAPI, projectId, queryClient, scope]
  );

  return useSyncExternalStore(
    subscribe,
    () => isDatabaseEventsConnected(scope),
    () => false
  );
};

/** Tables of the session environment. */
export const useGetDatabaseTables = (options?: AppQueryOptions) => {
  const databaseAPI = useDatabaseAPI();

  return useAppQuery({
    queryKey: useDatabaseQueryKey('tables'),
    queryFn: ({ signal }) => databaseAPI.getTables({ signal }),
    requireUser: true,
    requireProject: true,
    ...options,
  });
};

/** One table of the session environment. */
export const useGetDatabaseTable = (
  table: string,
  options?: AppQueryOptions
) => {
  const databaseAPI = useDatabaseAPI();

  return useAppQuery({
    queryKey: useDatabaseQueryKey('table', table),
    queryFn: ({ signal }) => databaseAPI.getTable(table, { signal }),
    requireUser: true,
    requireProject: true,
    ...options,
  });
};

/** Schema versions of a table. */
export const useGetDatabaseTableVersions = (
  table: string,
  options?: AppQueryOptions
) => {
  const databaseAPI = useDatabaseAPI();

  return useAppQuery({
    queryKey: useDatabaseQueryKey('table', table, 'versions'),
    queryFn: ({ signal }) => databaseAPI.getTableVersions(table, { signal }),
    requireUser: true,
    requireProject: true,
    ...options,
  });
};

/** Schema migrations of the session environment. */
export const useGetDatabaseMigrations = (
  filters: GetMigrationsParams = {},
  options?: AppQueryOptions
) => {
  const databaseAPI = useDatabaseAPI();
  const isLive = useDatabaseEvents();

  return useAppQuery({
    queryKey: useDatabaseQueryKey('migrations', filters),
    queryFn: ({ signal }) => databaseAPI.getMigrations(filters, { signal }),
    refetchInterval: (query) =>
      !isLive &&
      query.state.data?.data?.migrations.some((migration) =>
        ACTIVE_PROGRESS_STATUSES.has(migration.status)
      )
        ? ACTIVE_PROGRESS_REFRESH_MS
        : false,
    requireUser: true,
    requireProject: true,
    ...options,
  });
};

/** Versions of the tables in every environment of the project. */
export const useGetDatabaseEnvironmentsOverview = (
  options?: AppQueryOptions
) => {
  const databaseAPI = useDatabaseAPI();

  return useAppQuery({
    queryKey: useDatabaseQueryKey('environments'),
    queryFn: ({ signal }) => databaseAPI.getEnvironmentsOverview({ signal }),
    requireUser: true,
    requireProject: true,
    ...options,
  });
};

/** Public token of the session environment. */
export const useGetDatabasePublicToken = (options?: AppQueryOptions) => {
  const databaseAPI = useDatabaseAPI();

  return useAppQuery({
    queryKey: useDatabaseQueryKey('publicToken'),
    queryFn: ({ signal }) => databaseAPI.getPublicToken({ signal }),
    requireUser: true,
    requireProject: true,
    ...options,
  });
};

/** Background jobs of the session environment. */
export const useGetDatabaseJobs = (
  filters: GetJobsParams = {},
  options?: AppQueryOptions
) => {
  const databaseAPI = useDatabaseAPI();

  useDatabaseEvents();

  return useAppQuery({
    queryKey: useDatabaseQueryKey('jobs', filters),
    queryFn: ({ signal }) => databaseAPI.getJobs(filters, { signal }),
    requireUser: true,
    requireProject: true,
    ...options,
  });
};

/**
 * Progress of a background job, refreshed while it moves. Once it ends, the
 * other database queries are refreshed: the job changed the records.
 */
export const useGetDatabaseJob = (jobId: string, options?: AppQueryOptions) => {
  const databaseAPI = useDatabaseAPI();
  const queryClient = useQueryClient();
  const isLive = useDatabaseEvents();
  const query = useAppQuery({
    queryKey: useDatabaseQueryKey('job', jobId),
    queryFn: ({ signal }) => databaseAPI.getJob(jobId, { signal }),
    refetchInterval: (currentQuery) =>
      !isLive &&
      ACTIVE_PROGRESS_STATUSES.has(
        currentQuery.state.data?.data?.job.status ?? ''
      )
        ? ACTIVE_PROGRESS_REFRESH_MS
        : false,
    requireUser: true,
    requireProject: true,
    ...options,
  });
  const status = query.data?.data?.job.status;
  const previousStatusRef = useRef(status);

  useEffect(() => {
    const previousStatus = previousStatusRef.current;

    previousStatusRef.current = status;

    if (
      previousStatus !== undefined &&
      ACTIVE_PROGRESS_STATUSES.has(previousStatus) &&
      status !== undefined &&
      !ACTIVE_PROGRESS_STATUSES.has(status)
    ) {
      void queryClient.invalidateQueries({
        queryKey: [DATABASE_QUERY_KEY],
        predicate: (candidate) => !candidate.queryKey.includes('job'),
      });
    }
  }, [status, queryClient]);

  return query;
};

/** One page of records; the previous page stays displayed while loading. */
export const useQueryDatabaseRecords = (
  table: string,
  query: RecordQueryBody,
  options?: AppQueryOptions
) => {
  const databaseAPI = useDatabaseAPI();

  return useAppQuery({
    queryKey: useDatabaseQueryKey('table', table, 'records', query),
    queryFn: ({ signal }) => databaseAPI.queryRecords(table, query, { signal }),
    placeholderData: keepPreviousData,
    requireUser: true,
    requireProject: true,
    ...options,
  });
};

/** Refresh interval while a record has translations waiting for Auto-fill. */
const PENDING_TRANSLATION_REFRESH_MS = 3000;

/** One record, refreshed while translations are pending (UI-36). */
export const useGetDatabaseRecord = (
  table: string,
  recordId: string,
  query: GetRecordQuery = {},
  options?: AppQueryOptions
) => {
  const databaseAPI = useDatabaseAPI();
  // The translation jobs of the table refresh the record as they write it
  const isLive = useDatabaseEvents();

  return useAppQuery({
    queryKey: useDatabaseQueryKey('table', table, 'record', recordId, query),
    queryFn: ({ signal }) =>
      databaseAPI.getRecord(table, recordId, query, { signal }),
    refetchInterval: (currentQuery) =>
      !isLive &&
      Object.values(
        currentQuery.state.data?.data?.record.translations ?? {}
      ).some((fieldStates) =>
        Object.values(fieldStates).some((state) => state.status === 'pending')
      )
        ? PENDING_TRANSLATION_REFRESH_MS
        : false,
    requireUser: true,
    requireProject: true,
    ...options,
  });
};

/** Records referencing a record, grouped by table and field. */
export const useGetDatabaseRecordReferences = (
  table: string,
  recordId: string,
  options?: AppQueryOptions
) => {
  const databaseAPI = useDatabaseAPI();

  return useAppQuery({
    queryKey: useDatabaseQueryKey('table', table, 'references', recordId),
    queryFn: ({ signal }) =>
      databaseAPI.getRecordReferences(table, recordId, { signal }),
    requireUser: true,
    requireProject: true,
    ...options,
  });
};

/** Variants of a record. */
export const useGetDatabaseRecordVariants = (
  table: string,
  recordId: string,
  options?: AppQueryOptions
) => {
  const databaseAPI = useDatabaseAPI();

  return useAppQuery({
    queryKey: useDatabaseQueryKey('table', table, 'variants', recordId),
    queryFn: ({ signal }) =>
      databaseAPI.getRecordVariants(table, recordId, { signal }),
    requireUser: true,
    requireProject: true,
    ...options,
  });
};

/** Variants used in a table, with their number of records. */
export const useGetDatabaseTableVariants = (
  table: string,
  options?: AppQueryOptions
) => {
  const databaseAPI = useDatabaseAPI();

  return useAppQuery({
    queryKey: useDatabaseQueryKey('table', table, 'tableVariants'),
    queryFn: ({ signal }) => databaseAPI.getTableVariants(table, { signal }),
    requireUser: true,
    requireProject: true,
    ...options,
  });
};

/** Storage used by the session organization. */
export const useGetOrganizationStorage = (options?: AppQueryOptions) => {
  const databaseAPI = useDatabaseAPI();
  const { session } = useSession();

  return useAppQuery({
    queryKey: [
      DATABASE_QUERY_KEY,
      'organizationStorage',
      session?.organization?.id ?? null,
    ],
    queryFn: ({ signal }) => databaseAPI.getOrganizationStorage({ signal }),
    requireUser: true,
    requireOrganization: true,
    ...options,
  });
};

/** Stops serving version N-1 of a table. */
export const useClosePreviousTableVersion = () => {
  const databaseAPI = useDatabaseAPI();

  return useMutation({
    mutationKey: [DATABASE_QUERY_KEY, 'closePreviousVersion'],
    mutationFn: ({ table, version }: { table: string; version: number }) =>
      databaseAPI.closePreviousVersion(table, { version }),
    meta: invalidateDatabaseQueries,
  });
};

/** Deletes every record of a table. */
export const useTruncateDatabaseTable = () => {
  const databaseAPI = useDatabaseAPI();

  return useMutation({
    mutationKey: [DATABASE_QUERY_KEY, 'truncateTable'],
    mutationFn: ({
      table,
      ...confirmation
    }: DestructiveTableConfirmation & { table: string }) =>
      databaseAPI.truncateTable(table, confirmation),
    meta: invalidateDatabaseQueries,
  });
};

/** Deletes an archived table. */
export const useDeleteDatabaseTable = () => {
  const databaseAPI = useDatabaseAPI();

  return useMutation({
    mutationKey: [DATABASE_QUERY_KEY, 'deleteTable'],
    mutationFn: ({
      table,
      ...confirmation
    }: DestructiveTableConfirmation & { table: string }) =>
      databaseAPI.deleteTable(table, confirmation),
    meta: invalidateDatabaseQueries,
  });
};

/** Runs, pauses or resumes a schema migration. */
export const useControlDatabaseMigration = () => {
  const databaseAPI = useDatabaseAPI();

  return useMutation({
    mutationKey: [DATABASE_QUERY_KEY, 'controlMigration'],
    mutationFn: (params: ControlMigrationParams) =>
      databaseAPI.controlMigration(params),
    meta: invalidateDatabaseQueries,
  });
};

/** Replaces the public token of the session environment. */
export const useRotateDatabasePublicToken = () => {
  const databaseAPI = useDatabaseAPI();

  return useMutation({
    mutationKey: [DATABASE_QUERY_KEY, 'rotatePublicToken'],
    mutationFn: () => databaseAPI.rotatePublicToken(),
    meta: invalidateDatabaseQueries,
  });
};

/** Pauses, resumes or cancels a background job. */
export const useControlDatabaseJob = () => {
  const databaseAPI = useDatabaseAPI();

  return useMutation({
    mutationKey: [DATABASE_QUERY_KEY, 'controlJob'],
    mutationFn: (params: ControlJobParams) => databaseAPI.controlJob(params),
    meta: invalidateDatabaseQueries,
  });
};

/** Inserts records. */
export const useInsertDatabaseRecords = () => {
  const databaseAPI = useDatabaseAPI();

  return useMutation({
    mutationKey: [DATABASE_QUERY_KEY, 'insertRecords'],
    mutationFn: ({ table, ...body }: InsertRecordsBody & { table: string }) =>
      databaseAPI.insertRecords(table, body),
    meta: invalidateDatabaseQueries,
  });
};

/** Updates the fields of a record. */
export const useUpdateDatabaseRecord = () => {
  const databaseAPI = useDatabaseAPI();

  return useMutation({
    mutationKey: [DATABASE_QUERY_KEY, 'updateRecord'],
    mutationFn: ({
      table,
      recordId,
      ...body
    }: UpdateRecordBody & { table: string; recordId: string }) =>
      databaseAPI.updateRecord(table, recordId, body),
    meta: invalidateDatabaseQueries,
  });
};

/** Deletes a record. */
export const useDeleteDatabaseRecord = () => {
  const databaseAPI = useDatabaseAPI();

  return useMutation({
    mutationKey: [DATABASE_QUERY_KEY, 'deleteRecord'],
    mutationFn: ({ table, recordId }: { table: string; recordId: string }) =>
      databaseAPI.deleteRecord(table, recordId),
    meta: invalidateDatabaseQueries,
  });
};

/** Deletes several records. */
export const useDeleteDatabaseRecords = () => {
  const databaseAPI = useDatabaseAPI();

  return useMutation({
    mutationKey: [DATABASE_QUERY_KEY, 'deleteRecords'],
    mutationFn: ({ table, ids }: { table: string; ids: string[] }) =>
      databaseAPI.deleteRecords(table, { ids }),
    meta: invalidateDatabaseQueries,
  });
};

/** Creates or updates a variant of a record. */
export const useUpsertDatabaseRecordVariant = () => {
  const databaseAPI = useDatabaseAPI();

  return useMutation({
    mutationKey: [DATABASE_QUERY_KEY, 'upsertRecordVariant'],
    mutationFn: ({
      table,
      recordId,
      variantKey,
      ...body
    }: UpsertRecordVariantBody & {
      table: string;
      recordId: string;
      variantKey: string;
    }) => databaseAPI.upsertRecordVariant(table, recordId, variantKey, body),
    meta: invalidateDatabaseQueries,
  });
};

/** Deletes a variant of a record. */
export const useDeleteDatabaseRecordVariant = () => {
  const databaseAPI = useDatabaseAPI();

  return useMutation({
    mutationKey: [DATABASE_QUERY_KEY, 'deleteRecordVariant'],
    mutationFn: ({
      table,
      recordId,
      variantKey,
    }: {
      table: string;
      recordId: string;
      variantKey: string;
    }) => databaseAPI.deleteRecordVariant(table, recordId, variantKey),
    meta: invalidateDatabaseQueries,
  });
};

/** Applies a variant to its base record. */
export const usePromoteDatabaseRecordVariant = () => {
  const databaseAPI = useDatabaseAPI();

  return useMutation({
    mutationKey: [DATABASE_QUERY_KEY, 'promoteRecordVariant'],
    mutationFn: ({
      table,
      recordId,
      variantKey,
    }: {
      table: string;
      recordId: string;
      variantKey: string;
    }) => databaseAPI.promoteRecordVariant(table, recordId, variantKey),
    meta: invalidateDatabaseQueries,
  });
};

/** Promotes or deletes a variant on every record of a table. */
export const useRunDatabaseTableVariantAction = () => {
  const databaseAPI = useDatabaseAPI();

  return useMutation({
    mutationKey: [DATABASE_QUERY_KEY, 'runTableVariantAction'],
    mutationFn: ({
      confirmVariantKey,
      ...params
    }: TableVariantActionParams & TableVariantActionBody) =>
      databaseAPI.runTableVariantAction(params, { confirmVariantKey }),
    meta: invalidateDatabaseQueries,
  });
};

/** Translates records with Auto-fill, or estimates the cost (`dryRun`). */
export const useTranslateDatabaseRecords = () => {
  const databaseAPI = useDatabaseAPI();

  return useMutation({
    mutationKey: [DATABASE_QUERY_KEY, 'translateRecords'],
    mutationFn: ({
      table,
      ...body
    }: TranslateRecordsBody & { table: string }) =>
      databaseAPI.translateRecords(table, body),
    meta: invalidateDatabaseQueries,
  });
};

/** Exports records of a table; the caller turns them into a file. */
export const useExportDatabaseRecords = () => {
  const databaseAPI = useDatabaseAPI();

  return useMutation({
    mutationKey: [DATABASE_QUERY_KEY, 'exportRecords'],
    mutationFn: ({ table, ...query }: ExportRecordsQuery & { table: string }) =>
      databaseAPI.exportRecords(table, query),
  });
};

/** Imports records into a table. */
export const useImportDatabaseRecords = () => {
  const databaseAPI = useDatabaseAPI();

  return useMutation({
    mutationKey: [DATABASE_QUERY_KEY, 'importRecords'],
    mutationFn: ({ table, ...body }: ImportRecordsBody & { table: string }) =>
      databaseAPI.importRecords(table, body),
    meta: invalidateDatabaseQueries,
  });
};
