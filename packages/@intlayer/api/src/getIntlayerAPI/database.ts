import type {
  ClosePreviousVersionBody,
  ControlJobParams,
  ControlMigrationParams,
  ControlMigrationResult,
  GetMigrationRecordsQuery,
  GetMigrationRecordsResult,
  MigrationRecordsParams,
  MigrationResult,
  WriteMigrationRecordsBody,
  DatabaseRoutes,
  DeletedCountResult,
  DeleteRecordsBody,
  DeleteRecordVariantResult,
  DestructiveTableConfirmation,
  databaseContract,
  ExportRecordsQuery,
  ExportRecordsResult,
  GetEnvironmentsOverviewResult,
  GetJobsParams,
  GetJobsResult,
  GetMigrationsParams,
  GetMigrationsResult,
  GetOrganizationStorageResult,
  GetRecordQuery,
  GetRecordReferencesResult,
  GetRecordVariantsResult,
  GetTableResult,
  GetTablesResult,
  GetTableVariantsResult,
  GetTableVersionsResult,
  ImportRecordsBody,
  InsertRecordsBody,
  InsertRecordsResult,
  JobResult,
  OrganizationStorageRoutes,
  organizationStorageContract,
  PublicTokenResult,
  PushSchemasBody,
  PushSchemasResult,
  RecordPageResult,
  RecordQueryBody,
  RecordResult,
  RunBatchBody,
  RunBatchResult,
  TableVariantActionBody,
  TableVariantActionParams,
  TranslateRecordsBody,
  TranslateRecordsResult,
  UpdateRecordBody,
  UpsertRecordVariantBody,
  UpsertRecordVariantResult,
} from '@intlayer/backend-contract/database';
import type { RouteEndpoints } from '@intlayer/backend-contract/defineRoute';
import { buildRouteURL } from '@intlayer/backend-contract/defineRoute';
import { editor } from '@intlayer/config/built';
import { BACKEND_URL } from '@intlayer/config/defaultValues';
import type { IntlayerConfig } from '@intlayer/types/config';
import { createEndpoint } from '../cms/createIntlayerCMS';
import { type FetcherOptions, fetcher } from '../fetcher';

/** Prefix of the routes, checked against the backend contract. */
const databaseGroup = {
  prefix: '/api/database',
} as const satisfies Pick<typeof databaseContract, 'prefix'>;

/** Prefix of the organization storage route. */
const organizationStorageGroup = {
  prefix: '/api/organization/storage',
} as const satisfies Pick<typeof organizationStorageContract, 'prefix'>;

/**
 * Method and path of every route, checked against the backend contract at
 * compile time (the contract's zod schemas are never loaded).
 */
const databaseEndpoints = {
  pushSchemas: { method: 'PUT', path: '/schemas' },
  getTables: { method: 'GET', path: '/schemas' },
  getTable: { method: 'GET', path: '/schemas/:table' },
  getTableVersions: { method: 'GET', path: '/schemas/:table/versions' },
  closePreviousVersion: {
    method: 'POST',
    path: '/schemas/:table/versions/close',
  },
  truncateTable: { method: 'POST', path: '/schemas/:table/truncate' },
  deleteTable: { method: 'DELETE', path: '/schemas/:table' },
  getMigrations: { method: 'GET', path: '/migrations' },
  controlMigration: {
    method: 'POST',
    path: '/migrations/:migrationId/:action',
  },
  getMigrationRecords: {
    method: 'GET',
    path: '/migrations/:migrationId/records',
  },
  writeMigrationRecords: {
    method: 'POST',
    path: '/migrations/:migrationId/records',
  },
  finishMigration: {
    method: 'POST',
    path: '/migrations/:migrationId/finish',
  },
  getEnvironmentsOverview: { method: 'GET', path: '/environments' },
  streamEvents: { method: 'GET', path: '/events' },
  getPublicToken: { method: 'GET', path: '/public-token' },
  rotatePublicToken: { method: 'POST', path: '/public-token/rotate' },
  getJobs: { method: 'GET', path: '/jobs' },
  getJob: { method: 'GET', path: '/jobs/:jobId' },
  controlJob: { method: 'POST', path: '/jobs/:jobId/:action' },
  runBatch: { method: 'POST', path: '/batch' },
  queryRecords: { method: 'POST', path: '/:table/records/query' },
  getRecord: { method: 'GET', path: '/:table/records/:recordId' },
  insertRecords: { method: 'POST', path: '/:table/records' },
  updateRecord: { method: 'PATCH', path: '/:table/records/:recordId' },
  deleteRecord: { method: 'DELETE', path: '/:table/records/:recordId' },
  deleteRecords: { method: 'POST', path: '/:table/records/delete' },
  getRecordReferences: {
    method: 'GET',
    path: '/:table/records/:recordId/references',
  },
  getRecordVariants: {
    method: 'GET',
    path: '/:table/records/:recordId/variants',
  },
  upsertRecordVariant: {
    method: 'PUT',
    path: '/:table/records/:recordId/variants/:variantKey',
  },
  deleteRecordVariant: {
    method: 'DELETE',
    path: '/:table/records/:recordId/variants/:variantKey',
  },
  promoteRecordVariant: {
    method: 'POST',
    path: '/:table/records/:recordId/variants/:variantKey/promote',
  },
  getTableVariants: { method: 'GET', path: '/:table/variants' },
  runTableVariantAction: {
    method: 'POST',
    path: '/:table/variants/:variantKey/:action',
  },
  translateRecords: { method: 'POST', path: '/:table/translate' },
  exportRecords: { method: 'GET', path: '/:table/export' },
  importRecords: { method: 'POST', path: '/:table/import' },
} as const satisfies RouteEndpoints<DatabaseRoutes>;

const organizationStorageEndpoints = {
  getOrganizationStorage: { method: 'GET', path: '/' },
} as const satisfies RouteEndpoints<OrganizationStorageRoutes>;

/**
 * Client of Intlayer Database for the CMS (spec §10.1). The project and the
 * environment come from the session, never from the request.
 */
export const getDatabaseAPI = (
  authAPIOptions: FetcherOptions = {},
  intlayerConfig?: IntlayerConfig
) => {
  const backendURL =
    intlayerConfig?.editor?.backendURL ?? editor.backendURL ?? BACKEND_URL;

  /** Sends one request, never cached: database content changes at any time. */
  const send = <Result>(
    url: string,
    requestOptions: FetcherOptions,
    otherOptions: FetcherOptions
  ): Promise<Result> =>
    fetcher<Result>(url, authAPIOptions, otherOptions, {
      cache: 'no-store',
      ...requestOptions,
    });

  /** Pushes the tables of the configuration (spec §5.1). */
  const pushSchemas = (
    body: PushSchemasBody,
    otherOptions: FetcherOptions = {}
  ) =>
    send<PushSchemasResult>(
      buildRouteURL(backendURL, databaseGroup, databaseEndpoints.pushSchemas),
      { method: databaseEndpoints.pushSchemas.method, body },
      otherOptions
    );

  /** Lists the tables of the session environment. */
  const getTables = (otherOptions: FetcherOptions = {}) =>
    send<GetTablesResult>(
      buildRouteURL(backendURL, databaseGroup, databaseEndpoints.getTables),
      {},
      otherOptions
    );

  /** Gets one table. */
  const getTable = (table: string, otherOptions: FetcherOptions = {}) =>
    send<GetTableResult>(
      buildRouteURL(backendURL, databaseGroup, databaseEndpoints.getTable, {
        table,
      }),
      {},
      otherOptions
    );

  /** Lists the schema versions of a table. */
  const getTableVersions = (table: string, otherOptions: FetcherOptions = {}) =>
    send<GetTableVersionsResult>(
      buildRouteURL(
        backendURL,
        databaseGroup,
        databaseEndpoints.getTableVersions,
        { table }
      ),
      {},
      otherOptions
    );

  /** Stops serving version N-1 of a table (spec §5.5.2). */
  const closePreviousVersion = (
    table: string,
    body: ClosePreviousVersionBody,
    otherOptions: FetcherOptions = {}
  ) =>
    send<GetTableResult>(
      buildRouteURL(
        backendURL,
        databaseGroup,
        databaseEndpoints.closePreviousVersion,
        { table }
      ),
      { method: databaseEndpoints.closePreviousVersion.method, body },
      otherOptions
    );

  /** Deletes every record of a table. */
  const truncateTable = (
    table: string,
    confirmation: DestructiveTableConfirmation,
    otherOptions: FetcherOptions = {}
  ) =>
    send<DeletedCountResult>(
      buildRouteURL(
        backendURL,
        databaseGroup,
        databaseEndpoints.truncateTable,
        { table }
      ),
      { method: databaseEndpoints.truncateTable.method, body: confirmation },
      otherOptions
    );

  /** Deletes an archived table and its records. */
  const deleteTable = (
    table: string,
    confirmation: DestructiveTableConfirmation,
    otherOptions: FetcherOptions = {}
  ) =>
    send<DeletedCountResult>(
      buildRouteURL(backendURL, databaseGroup, databaseEndpoints.deleteTable, {
        table,
      }),
      { method: databaseEndpoints.deleteTable.method, params: confirmation },
      otherOptions
    );

  /** Lists the schema migrations of the session environment. */
  const getMigrations = (
    filters: GetMigrationsParams = {},
    otherOptions: FetcherOptions = {}
  ) =>
    send<GetMigrationsResult>(
      buildRouteURL(backendURL, databaseGroup, databaseEndpoints.getMigrations),
      { params: filters },
      otherOptions
    );

  /**
   * URL of the stream of job and migration changes (server-sent events), for
   * an `EventSource` opened with credentials.
   */
  const getEventsURL = () =>
    buildRouteURL(backendURL, databaseGroup, databaseEndpoints.streamEvents);

  /** Records a function migration has not processed yet (spec §5.5.3). */
  const getMigrationRecords = (
    { migrationId }: MigrationRecordsParams,
    query: GetMigrationRecordsQuery = {},
    otherOptions: FetcherOptions = {}
  ) =>
    send<GetMigrationRecordsResult>(
      buildRouteURL(
        backendURL,
        databaseGroup,
        databaseEndpoints.getMigrationRecords,
        { migrationId }
      ),
      { params: query },
      otherOptions
    );

  /** Writes records transformed by a function migration. */
  const writeMigrationRecords = (
    { migrationId }: MigrationRecordsParams,
    body: WriteMigrationRecordsBody,
    otherOptions: FetcherOptions = {}
  ) =>
    send<MigrationResult>(
      buildRouteURL(
        backendURL,
        databaseGroup,
        databaseEndpoints.writeMigrationRecords,
        { migrationId }
      ),
      { method: databaseEndpoints.writeMigrationRecords.method, body },
      otherOptions
    );

  /** Ends a function migration and reopens its table. */
  const finishMigration = (
    { migrationId }: MigrationRecordsParams,
    otherOptions: FetcherOptions = {}
  ) =>
    send<MigrationResult>(
      buildRouteURL(
        backendURL,
        databaseGroup,
        databaseEndpoints.finishMigration,
        { migrationId }
      ),
      { method: databaseEndpoints.finishMigration.method },
      otherOptions
    );

  /** Runs, pauses, resumes or reverts a schema migration. */
  const controlMigration = (
    { migrationId, action }: ControlMigrationParams,
    otherOptions: FetcherOptions = {}
  ) =>
    send<ControlMigrationResult>(
      buildRouteURL(
        backendURL,
        databaseGroup,
        databaseEndpoints.controlMigration,
        { migrationId, action }
      ),
      { method: databaseEndpoints.controlMigration.method },
      otherOptions
    );

  /** Compares the tables of every environment of the project. */
  const getEnvironmentsOverview = (otherOptions: FetcherOptions = {}) =>
    send<GetEnvironmentsOverviewResult>(
      buildRouteURL(
        backendURL,
        databaseGroup,
        databaseEndpoints.getEnvironmentsOverview
      ),
      {},
      otherOptions
    );

  /** Gets the public token of the session environment. */
  const getPublicToken = (otherOptions: FetcherOptions = {}) =>
    send<PublicTokenResult>(
      buildRouteURL(
        backendURL,
        databaseGroup,
        databaseEndpoints.getPublicToken
      ),
      {},
      otherOptions
    );

  /** Replaces the public token of the session environment. */
  const rotatePublicToken = (otherOptions: FetcherOptions = {}) =>
    send<PublicTokenResult>(
      buildRouteURL(
        backendURL,
        databaseGroup,
        databaseEndpoints.rotatePublicToken
      ),
      { method: databaseEndpoints.rotatePublicToken.method },
      otherOptions
    );

  /** Lists the background jobs of the session environment. */
  const getJobs = (
    filters: GetJobsParams = {},
    otherOptions: FetcherOptions = {}
  ) =>
    send<GetJobsResult>(
      buildRouteURL(backendURL, databaseGroup, databaseEndpoints.getJobs),
      { params: filters },
      otherOptions
    );

  /** Gets the progress of a background job. */
  const getJob = (jobId: string, otherOptions: FetcherOptions = {}) =>
    send<JobResult>(
      buildRouteURL(backendURL, databaseGroup, databaseEndpoints.getJob, {
        jobId,
      }),
      {},
      otherOptions
    );

  /** Pauses, resumes or cancels a background job. */
  const controlJob = (
    { jobId, action }: ControlJobParams,
    otherOptions: FetcherOptions = {}
  ) =>
    send<JobResult>(
      buildRouteURL(backendURL, databaseGroup, databaseEndpoints.controlJob, {
        jobId,
        action,
      }),
      { method: databaseEndpoints.controlJob.method },
      otherOptions
    );

  /** Runs atomic writes on several tables. */
  const runBatch = (body: RunBatchBody, otherOptions: FetcherOptions = {}) =>
    send<RunBatchResult>(
      buildRouteURL(backendURL, databaseGroup, databaseEndpoints.runBatch),
      { method: databaseEndpoints.runBatch.method, body },
      otherOptions
    );

  /** Lists the records of a table. */
  const queryRecords = (
    table: string,
    query: RecordQueryBody,
    otherOptions: FetcherOptions = {}
  ) =>
    send<RecordPageResult>(
      buildRouteURL(backendURL, databaseGroup, databaseEndpoints.queryRecords, {
        table,
      }),
      { method: databaseEndpoints.queryRecords.method, body: query },
      otherOptions
    );

  /** Gets one record. */
  const getRecord = (
    table: string,
    recordId: string,
    query: GetRecordQuery = {},
    otherOptions: FetcherOptions = {}
  ) =>
    send<RecordResult>(
      buildRouteURL(backendURL, databaseGroup, databaseEndpoints.getRecord, {
        table,
        recordId,
      }),
      { params: query },
      otherOptions
    );

  /** Inserts one or several records. */
  const insertRecords = (
    table: string,
    body: InsertRecordsBody,
    otherOptions: FetcherOptions = {}
  ) =>
    send<InsertRecordsResult>(
      buildRouteURL(
        backendURL,
        databaseGroup,
        databaseEndpoints.insertRecords,
        { table }
      ),
      { method: databaseEndpoints.insertRecords.method, body },
      otherOptions
    );

  /** Updates the fields of a record. */
  const updateRecord = (
    table: string,
    recordId: string,
    body: UpdateRecordBody,
    otherOptions: FetcherOptions = {}
  ) =>
    send<RecordResult>(
      buildRouteURL(backendURL, databaseGroup, databaseEndpoints.updateRecord, {
        table,
        recordId,
      }),
      { method: databaseEndpoints.updateRecord.method, body },
      otherOptions
    );

  /** Deletes a record. */
  const deleteRecord = (
    table: string,
    recordId: string,
    otherOptions: FetcherOptions = {}
  ) =>
    send<DeletedCountResult>(
      buildRouteURL(backendURL, databaseGroup, databaseEndpoints.deleteRecord, {
        table,
        recordId,
      }),
      { method: databaseEndpoints.deleteRecord.method },
      otherOptions
    );

  /** Deletes several records. */
  const deleteRecords = (
    table: string,
    body: DeleteRecordsBody,
    otherOptions: FetcherOptions = {}
  ) =>
    send<DeletedCountResult>(
      buildRouteURL(
        backendURL,
        databaseGroup,
        databaseEndpoints.deleteRecords,
        { table }
      ),
      { method: databaseEndpoints.deleteRecords.method, body },
      otherOptions
    );

  /** Lists the records referencing a record (spec §4.6). */
  const getRecordReferences = (
    table: string,
    recordId: string,
    otherOptions: FetcherOptions = {}
  ) =>
    send<GetRecordReferencesResult>(
      buildRouteURL(
        backendURL,
        databaseGroup,
        databaseEndpoints.getRecordReferences,
        { table, recordId }
      ),
      {},
      otherOptions
    );

  /** Lists the variants of a record (spec §8.3). */
  const getRecordVariants = (
    table: string,
    recordId: string,
    otherOptions: FetcherOptions = {}
  ) =>
    send<GetRecordVariantsResult>(
      buildRouteURL(
        backendURL,
        databaseGroup,
        databaseEndpoints.getRecordVariants,
        { table, recordId }
      ),
      {},
      otherOptions
    );

  /** Creates or updates a variant of a record. */
  const upsertRecordVariant = (
    table: string,
    recordId: string,
    variantKey: string,
    body: UpsertRecordVariantBody,
    otherOptions: FetcherOptions = {}
  ) =>
    send<UpsertRecordVariantResult>(
      buildRouteURL(
        backendURL,
        databaseGroup,
        databaseEndpoints.upsertRecordVariant,
        { table, recordId, variantKey }
      ),
      { method: databaseEndpoints.upsertRecordVariant.method, body },
      otherOptions
    );

  /** Deletes a variant of a record. */
  const deleteRecordVariant = (
    table: string,
    recordId: string,
    variantKey: string,
    otherOptions: FetcherOptions = {}
  ) =>
    send<DeleteRecordVariantResult>(
      buildRouteURL(
        backendURL,
        databaseGroup,
        databaseEndpoints.deleteRecordVariant,
        { table, recordId, variantKey }
      ),
      { method: databaseEndpoints.deleteRecordVariant.method },
      otherOptions
    );

  /** Applies a variant to its base record. */
  const promoteRecordVariant = (
    table: string,
    recordId: string,
    variantKey: string,
    otherOptions: FetcherOptions = {}
  ) =>
    send<RecordResult>(
      buildRouteURL(
        backendURL,
        databaseGroup,
        databaseEndpoints.promoteRecordVariant,
        { table, recordId, variantKey }
      ),
      { method: databaseEndpoints.promoteRecordVariant.method },
      otherOptions
    );

  /** Lists the variants used in a table, with their number of records. */
  const getTableVariants = (table: string, otherOptions: FetcherOptions = {}) =>
    send<GetTableVariantsResult>(
      buildRouteURL(
        backendURL,
        databaseGroup,
        databaseEndpoints.getTableVariants,
        { table }
      ),
      {},
      otherOptions
    );

  /** Promotes or deletes a variant on every record of a table (background job). */
  const runTableVariantAction = (
    { table, variantKey, action }: TableVariantActionParams,
    body: TableVariantActionBody,
    otherOptions: FetcherOptions = {}
  ) =>
    send<JobResult>(
      buildRouteURL(
        backendURL,
        databaseGroup,
        databaseEndpoints.runTableVariantAction,
        { table, variantKey, action }
      ),
      { method: databaseEndpoints.runTableVariantAction.method, body },
      otherOptions
    );

  /** Translates records with Auto-fill, or estimates the cost (`dryRun`). */
  const translateRecords = (
    table: string,
    body: TranslateRecordsBody,
    otherOptions: FetcherOptions = {}
  ) =>
    send<TranslateRecordsResult>(
      buildRouteURL(
        backendURL,
        databaseGroup,
        databaseEndpoints.translateRecords,
        { table }
      ),
      { method: databaseEndpoints.translateRecords.method, body },
      otherOptions
    );

  /** Exports records of a table. */
  const exportRecords = (
    table: string,
    query: ExportRecordsQuery = {},
    otherOptions: FetcherOptions = {}
  ) =>
    send<ExportRecordsResult>(
      buildRouteURL(
        backendURL,
        databaseGroup,
        databaseEndpoints.exportRecords,
        { table }
      ),
      { params: query },
      otherOptions
    );

  /** Imports records into a table (background job). */
  const importRecords = (
    table: string,
    body: ImportRecordsBody,
    otherOptions: FetcherOptions = {}
  ) =>
    send<JobResult>(
      buildRouteURL(
        backendURL,
        databaseGroup,
        databaseEndpoints.importRecords,
        { table }
      ),
      { method: databaseEndpoints.importRecords.method, body },
      otherOptions
    );

  /** Gets the storage used by the session organization (spec §6.6). */
  const getOrganizationStorage = (otherOptions: FetcherOptions = {}) =>
    send<GetOrganizationStorageResult>(
      buildRouteURL(
        backendURL,
        organizationStorageGroup,
        organizationStorageEndpoints.getOrganizationStorage
      ),
      {},
      otherOptions
    );

  return {
    pushSchemas,
    getTables,
    getTable,
    getTableVersions,
    closePreviousVersion,
    truncateTable,
    deleteTable,
    getMigrations,
    controlMigration,
    getEventsURL,
    getMigrationRecords,
    writeMigrationRecords,
    finishMigration,
    getEnvironmentsOverview,
    getPublicToken,
    rotatePublicToken,
    getJobs,
    getJob,
    controlJob,
    runBatch,
    queryRecords,
    getRecord,
    insertRecords,
    updateRecord,
    deleteRecord,
    deleteRecords,
    getRecordReferences,
    getRecordVariants,
    upsertRecordVariant,
    deleteRecordVariant,
    promoteRecordVariant,
    getTableVariants,
    runTableVariantAction,
    translateRecords,
    exportRecords,
    importRecords,
    getOrganizationStorage,
  };
};

/** Client returned by {@link getDatabaseAPI}. */
export type DatabaseAPI = ReturnType<typeof getDatabaseAPI>;

/**
 * Authenticated `database` endpoint bound to an Intlayer CMS authenticator.
 *
 * Pass an authenticator created with `createIntlayerCMS`, or omit it to use
 * the build-time configuration (`@intlayer/config/built`).
 */
export const databaseEndpoint = createEndpoint(getDatabaseAPI);
