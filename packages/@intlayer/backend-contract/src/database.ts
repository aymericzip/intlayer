import type { Locale } from '@intlayer/types/allLocales';
import type {
  DatabaseAutoFillOptions,
  DatabaseOwnerOperation,
  DatabaseRelationConfig,
} from '@intlayer/types/config';
import type { DictionaryVariantValue } from '@intlayer/types/dictionary';
import { z } from 'zod/mini';
import {
  dateTimeSchema,
  isJSONObject,
  repeatableQueryValueSchema,
  typedStringSchema,
  typedValueSchema,
} from './common';
import {
  defineRoute,
  defineRouteGroup,
  type RouteBodyInput,
  type RouteParams,
  type RouteQuerystring,
} from './defineRoute';
import { type ResponseData, responseDataSchema } from './responseData';

/*
 * Wire shapes of Intlayer Database (spec §6.2, §9, §10.1). The contract may
 * only depend on `@intlayer/types`: the types owned by `@intlayer/db` are
 * mirrored here, with the same structure.
 */

/** Primitive types of JSON Schema. */
export type DatabaseJsonSchemaType =
  | 'string'
  | 'number'
  | 'integer'
  | 'boolean'
  | 'object'
  | 'array'
  | 'null';

/** Editor of a translatable field in the CMS, and hint given to the AI. */
export type DatabaseTranslatableFormat = 'text' | 'markdown' | 'html';

/** What happens to a referencing record when its target is deleted. */
export type DatabaseOnDeleteAction = 'restrict' | 'cascade' | 'unlink';

/** Intlayer metadata of a JSON Schema node (`translatable()`, `id()`, `z.date()`). */
export type DatabaseFieldMetadata =
  | {
      translatable: true;
      format?: DatabaseTranslatableFormat;
      autoFill?: boolean;
    }
  | { ref: string; onDelete: DatabaseOnDeleteAction }
  | { date: true };

/** Subset of JSON Schema a table accepts, plus the `intlayer` metadata key. */
export type DatabaseJsonSchemaNode = {
  type?: DatabaseJsonSchemaType | DatabaseJsonSchemaType[];
  properties?: Record<string, DatabaseJsonSchemaNode>;
  required?: string[];
  additionalProperties?: boolean | DatabaseJsonSchemaNode;
  items?: DatabaseJsonSchemaNode;
  prefixItems?: DatabaseJsonSchemaNode[];
  anyOf?: DatabaseJsonSchemaNode[];
  oneOf?: DatabaseJsonSchemaNode[];
  allOf?: DatabaseJsonSchemaNode[];
  enum?: unknown[];
  const?: unknown;
  format?: string;
  pattern?: string;
  minLength?: number;
  maxLength?: number;
  minimum?: number;
  maximum?: number;
  exclusiveMinimum?: number;
  exclusiveMaximum?: number;
  multipleOf?: number;
  minItems?: number;
  maxItems?: number;
  default?: unknown;
  description?: string;
  title?: string;
  intlayer?: DatabaseFieldMetadata;
};

/** Filter of the DSL (spec §9.3), kept as JSON: the backend validates it. */
export type DatabaseWhereInput = Record<string, unknown>;

/** Variant of a record: a name, or an object (`{ tenant: 'school1' }`). */
export type DatabaseVariantValue = DictionaryVariantValue;

const localeSchema = typedStringSchema<Locale>();
const jsonObjectSchema =
  typedValueSchema<Record<string, unknown>>(isJSONObject);
const jsonSchemaNodeSchema =
  typedValueSchema<DatabaseJsonSchemaNode>(isJSONObject);
const whereSchema = typedValueSchema<DatabaseWhereInput>(isJSONObject);
const variantValueSchema = typedValueSchema<DatabaseVariantValue>(
  (value) => typeof value === 'string' || isJSONObject(value)
);

/** Status of one locale of one translatable field (spec §7.2). */
export const translationStatusSchema = z.enum([
  'source',
  'manual',
  'auto',
  'pending',
  'stale',
  'failed',
]);

/** Translation state of one locale of one field. */
export const translationStateSchema = z.object({
  status: translationStatusSchema,
  sourceHash: z.optional(z.string()),
  updatedAt: dateTimeSchema,
  /** Why the translation failed (`STORAGE_LIMIT_REACHED`…). */
  reason: z.optional(z.string()),
});

/** Translation states of a record: field path, then locale. */
const recordTranslationsSchema = z.record(
  z.string(),
  z.record(z.string(), translationStateSchema)
);

/** Who wrote a record (spec §10.2.5). */
export const recordActorSchema = z.object({
  kind: z.enum(['user', 'accessKey', 'endUser', 'autoFill', 'migration']),
  id: z.string(),
  /** Display name, when the backend resolves it (user, access key). */
  name: z.optional(z.string()),
});

/** Date fields (dotted paths) of each table present in a response. */
const dateFieldsSchema = z.record(z.string(), z.array(z.string()));

/** Relations loaded by `include`, by relation name (recursive, kept as JSON). */
export type DatabaseIncludedRelationAPI =
  | { kind: 'one'; record: DatabaseRecordAPI | null }
  | { kind: 'many'; records: DatabaseRecordAPI[] }
  | { kind: 'page'; records: DatabaseRecordAPI[]; cursor: string | null }
  | { kind: 'count'; count: number };

/**
 * A record as returned by the API: dates are ISO strings. A strict object:
 * its type is narrowed with `Omit` below, which an index signature would
 * widen to `unknown`.
 */
export const databaseRecordSchema = z.object({
  _id: z.string(),
  table: z.string(),
  /**
   * Content. A translatable field holds a string when the read had a
   * `locale`, a value per locale otherwise.
   */
  data: jsonObjectSchema,
  sourceLocale: localeSchema,
  translations: z.optional(recordTranslationsSchema),
  /** Status of each translatable field in the requested locale. */
  translationStatuses: z.optional(
    z.record(
      z.string(),
      z.union([translationStatusSchema, z.literal('missing')])
    )
  ),
  /** Variant served, `null` for the base record. */
  variant: z.optional(z.nullable(variantValueSchema)),
  /** Number of variants of the record, on CMS lists. */
  variantCount: z.optional(z.number()),
  schemaVersion: z.number(),
  schemaValid: z.boolean(),
  createdAt: dateTimeSchema,
  updatedAt: dateTimeSchema,
  createdBy: z.optional(recordActorSchema),
  updatedBy: z.optional(recordActorSchema),
  included: z.optional(
    typedValueSchema<Record<string, DatabaseIncludedRelationAPI>>(isJSONObject)
  ),
});

/** A variant of a record, with the fields it overrides only. */
export const databaseVariantSchema = z.object({
  variant: variantValueSchema,
  /** Name, or `sha256:<hex>` of an object variant. */
  variantKey: z.string(),
  data: jsonObjectSchema,
  translations: z.optional(recordTranslationsSchema),
  createdAt: dateTimeSchema,
  updatedAt: dateTimeSchema,
});

/** Index of a table, in its explicit form. */
const tableIndexSchema = z.object({
  fields: z.array(z.string()),
  unique: z.boolean(),
});

/** What the public token reads (spec §10.2.6): `false`, or a scope. */
const publicReadSchema = z.union([
  z.literal(false),
  z.object({
    where: z.optional(whereSchema),
    fields: z.optional(z.array(z.string())),
  }),
]);

/** Ownership rule of a table (spec §9.7). */
const ownerRuleSchema = z.object({
  field: z.string(),
  allow: z.array(typedStringSchema<DatabaseOwnerOperation>()),
  writableFields: z.array(z.string()),
});

/** Options of a table, in their explicit form (`NormalizedTableOptions`). */
export const tableOptionsSchema = z.looseObject({
  indexes: z.array(tableIndexSchema),
  autoFill: z.optional(
    z.union([z.boolean(), typedValueSchema<DatabaseAutoFillOptions>()])
  ),
  publicRead: publicReadSchema,
  owner: z.nullable(ownerRuleSchema),
  relations: z.optional(
    z.record(z.string(), typedValueSchema<DatabaseRelationConfig>())
  ),
  variants: z.object({
    enabled: z.boolean(),
    /** Allowed names; `null` accepts any name. */
    names: z.nullable(z.array(z.string())),
    objects: z.boolean(),
  }),
  /** Keys of the dictionary tags attached to the table. */
  tags: z.optional(z.array(z.string())),
});

/** A table as pushed by `intlayer config push` (`TableDefinition`). */
export const tableDefinitionSchema = z.object({
  name: z.string().check(z.minLength(1)),
  description: z.optional(z.string()),
  jsonSchema: jsonSchemaNodeSchema,
  /** `sha256:<hex>` of the canonical JSON Schema. */
  schemaHash: z.string(),
  options: tableOptionsSchema,
});

/**
 * - `active`: readable and writable.
 * - `archived`: removed from the configuration, kept until deleted.
 * - `migrating`: a schema migration runs, writes are refused.
 */
export const tableStatusSchema = z.enum(['active', 'archived', 'migrating']);

/** Physical storage of a table (spec §6.3). */
export const tableStorageSchema = z.enum(['shared', 'dedicated', 'migrating']);

/** A table of the session's project and environment, for the CMS. */
export const databaseTableSchema = z.looseObject({
  ...tableDefinitionSchema.shape,
  version: z.number(),
  status: tableStatusSchema,
  storage: tableStorageSchema,
  recordCount: z.number(),
  storageBytes: z.number(),
  /** Share of translated values per locale, from 0 to 1. */
  translatedRatioByLocale: z.optional(z.record(z.string(), z.number())),
  lastPushedAt: z.optional(dateTimeSchema),
  lastPushedBy: z.optional(recordActorSchema),
  /** Version N-1 still served to the previous application (spec §5.5.2). */
  previousVersion: z.optional(
    z.nullable(
      z.object({
        version: z.number(),
        servedUntil: dateTimeSchema,
      })
    )
  ),
  /** Running schema migration, when `status` is `migrating`. */
  migrationId: z.optional(z.nullable(z.string())),
  createdAt: dateTimeSchema,
  updatedAt: dateTimeSchema,
});

/** One version of the schema of a table (`database_table_versions`). */
export const tableVersionSchema = z.object({
  version: z.number(),
  schemaHash: z.string(),
  jsonSchema: jsonSchemaNodeSchema,
  options: z.optional(tableOptionsSchema),
  createdAt: dateTimeSchema,
  createdBy: z.optional(recordActorSchema),
});

/** One change between two versions of a table, as computed by the push. */
const schemaChangeSchema = z.looseObject({
  kind: z.string(),
  path: z.optional(z.string()),
  compatibility: z.enum(['compatible', 'incompatible']),
  dataLoss: z.optional(z.boolean()),
  message: z.string(),
});

/** Diff of one table at push time (`SchemaChangeReport`). */
export const schemaChangeReportSchema = z.looseObject({
  table: z.string(),
  classification: z.enum([
    'created',
    'unchanged',
    'compatible',
    'incompatible',
    'archived',
  ]),
  changes: z.array(schemaChangeSchema),
  /** Records failing the new schema, for an incompatible change. */
  invalidRecordCount: z.optional(z.number()),
});

/** Failure of one record in a migration or a background job. */
const recordFailureSchema = z.object({
  recordId: z.optional(z.string()),
  table: z.optional(z.string()),
  locale: z.optional(localeSchema),
  reason: z.string(),
});

/** One step of a declarative migration (`TransformStep` of `@intlayer/db`). */
const transformStepSchema = z.looseObject({ type: z.string() });

/** Declarative migration pushed with the tables (spec §5.5.1). */
export const pushedMigrationSchema = z.object({
  /** File name without extension, ordered. */
  id: z.string().check(z.minLength(1)),
  table: z.string(),
  description: z.optional(z.string()),
  /** Declarative steps; empty for a migration written as a function. */
  steps: z.array(transformStepSchema),
  /** `function`: run by the CLI with `up()` (spec §5.5.3). Default: `steps`. */
  kind: z.optional(z.enum(['steps', 'function'])),
  /** `sha256:<hex>` of the table and the steps (or of the function source). */
  checksum: z.string(),
});

/** Schema migration of one table in one environment (spec §5.5, §5.6). */
export const databaseMigrationSchema = z.object({
  id: z.string(),
  /** File name of the migration, without extension. */
  migrationId: z.optional(z.string()),
  description: z.optional(z.string()),
  /** `function`: run by the CLI (`intlayer db migrate`). */
  kind: z.optional(z.enum(['steps', 'function'])),
  table: z.string(),
  fromVersion: z.number(),
  toVersion: z.number(),
  status: z.enum(['pending', 'running', 'paused', 'done', 'failed']),
  processed: z.number(),
  total: z.number(),
  failures: z.array(recordFailureSchema),
  createdAt: dateTimeSchema,
  updatedAt: dateTimeSchema,
});

/** Kind of a background job. */
export const databaseJobTypeSchema = z.enum([
  'translate',
  'import',
  'promoteTableVariant',
  'deleteTableVariant',
  'migrateEnvironment',
]);

/** Background job: bulk translation, import, end of an A/B test (spec §8.3). */
export const databaseJobSchema = z.object({
  id: z.string(),
  type: databaseJobTypeSchema,
  table: z.optional(z.string()),
  status: z.enum([
    'queued',
    'running',
    'paused',
    'done',
    'failed',
    'cancelled',
  ]),
  processed: z.number(),
  total: z.number(),
  /** Progress per locale, for a translation. */
  progressByLocale: z.optional(
    z.record(z.string(), z.object({ processed: z.number(), total: z.number() }))
  ),
  failures: z.array(recordFailureSchema),
  /** Final report: inserted, replaced, skipped, failed. */
  report: z.optional(z.record(z.string(), z.number())),
  createdAt: dateTimeSchema,
  updatedAt: dateTimeSchema,
});

/** Records of another table referencing a record (spec §4.6). */
export const incomingReferenceGroupSchema = z.object({
  table: z.string(),
  field: z.string(),
  onDelete: z.enum(['restrict', 'cascade', 'unlink']),
  count: z.number(),
  /** First referencing records, for links in the CMS. */
  recordIds: z.array(z.string()),
});

/** Estimate shown before a translation (spec §6.6). */
export const translationEstimateSchema = z.object({
  recordCount: z.number(),
  valueCount: z.number(),
  addedBytes: z.number(),
  /** Bytes left in the plan, `null` when unlimited. */
  availableBytes: z.nullable(z.number()),
  aiCredits: z.number(),
});

/** Variant used by records of a table, with its number of records. */
export const tableVariantSummarySchema = z.object({
  variantKey: z.string(),
  variant: variantValueSchema,
  recordCount: z.number(),
});

/** One environment and the versions of its tables (spec §5.6). */
export const environmentDatabaseOverviewSchema = z.object({
  /** `null` for production. */
  environmentId: z.nullable(z.string()),
  name: z.string(),
  isProduction: z.boolean(),
  tables: z.array(
    z.object({
      name: z.string(),
      version: z.number(),
      schemaHash: z.string(),
      status: tableStatusSchema,
      pendingMigrations: z.number(),
    })
  ),
});

/** Public token of the environment (spec §10.2.6). */
export const publicTokenSchema = z.object({
  token: z.nullable(z.string()),
  createdAt: z.optional(dateTimeSchema),
});

/** Organization storage, shared by its projects and environments (spec §6.6). */
export const organizationStorageSchema = z.object({
  usedBytes: z.number(),
  /** Size of the assets (« Ressources ») of the organization's projects. */
  assetsBytes: z.optional(z.number()),
  /** Size of the assets of the session project alone. */
  projectAssetsBytes: z.optional(z.number()),
  /** `null`: unlimited (ENTERPRISE, LIFETIME, self-hosted). */
  limitBytes: z.nullable(z.number()),
  breakdown: z.array(
    z.object({
      projectId: z.string(),
      projectName: z.string(),
      environmentId: z.nullable(z.string()),
      environmentName: z.string(),
      table: z.string(),
      recordCount: z.number(),
      storageBytes: z.number(),
    })
  ),
});

/** Read options, as JSON values in the query string. */
const readQueryShape = {
  locale: z.optional(localeSchema),
  fallbackLocale: z.optional(localeSchema),
  /** Comma-separated field paths. */
  select: z.optional(z.string()),
  withTranslationStatus: z.optional(z.enum(['true', 'false'])),
  /** JSON of a variant or a variant chain. */
  variant: z.optional(z.string()),
  /** JSON of the `include` option. */
  include: z.optional(z.string()),
};

/** Body of a list (`RecordQuery`). */
const recordQuerySchema = z.object({
  /** Query translated values without projecting the response to one locale. */
  filterLocale: z.optional(localeSchema),
  sortLocale: z.optional(localeSchema),
  where: z.optional(whereSchema),
  orderBy: z.optional(z.record(z.string(), z.enum(['asc', 'desc']))),
  limit: z.optional(z.number().check(z.minimum(1), z.maximum(100))),
  cursor: z.optional(z.string()),
  locale: z.optional(localeSchema),
  fallbackLocale: z.optional(localeSchema),
  variant: z.optional(
    z.union([variantValueSchema, z.array(variantValueSchema)])
  ),
  select: z.optional(z.array(z.string())),
  include: z.optional(jsonObjectSchema),
  withTranslationStatus: z.optional(z.boolean()),
});

/** Options of a write. */
const writeOptionsSchema = z.object({ locale: z.optional(localeSchema) });

/** One write of a batch (spec §9.1). */
const batchOperationSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('insert'),
    table: z.string(),
    operationId: z.string(),
    data: jsonObjectSchema,
    options: z.optional(writeOptionsSchema),
  }),
  z.object({
    type: z.literal('update'),
    table: z.string(),
    recordId: z.string(),
    patch: jsonObjectSchema,
    options: z.optional(
      z.object({
        locale: z.optional(localeSchema),
        expectedUpdatedAt: z.optional(dateTimeSchema),
      })
    ),
  }),
  z.object({
    type: z.literal('delete'),
    table: z.string(),
    recordId: z.string(),
  }),
]);

/** Confirmation of a destructive action (spec §10.2.4, UI-71). */
const destructiveConfirmationShape = {
  /** Name of the table, typed by the user. */
  confirmTable: z.string(),
  /** Name of the environment, required in production. */
  confirmEnvironment: z.optional(z.string()),
};

const tableParamsSchema = z.object({ table: z.string().check(z.minLength(1)) });
const recordParamsSchema = z.object({
  table: z.string().check(z.minLength(1)),
  recordId: z.string().check(z.minLength(1)),
});
const recordVariantParamsSchema = z.object({
  ...recordParamsSchema.shape,
  variantKey: z.string().check(z.minLength(1)),
});

const recordResponseSchema = responseDataSchema(
  z.object({ record: databaseRecordSchema, dateFields: dateFieldsSchema })
);
const recordPageResponseSchema = responseDataSchema(
  z.object({
    records: z.array(databaseRecordSchema),
    /** Cursor of the next page, `null` on the last one. */
    cursor: z.nullable(z.string()),
    dateFields: dateFieldsSchema,
  })
);
const deletedCountResponseSchema = responseDataSchema(
  z.object({ deleted: z.number() })
);
const tableResponseSchema = responseDataSchema(
  z.object({ table: databaseTableSchema })
);
const jobResponseSchema = responseDataSchema(
  z.object({ job: databaseJobSchema })
);
const publicTokenResponseSchema = responseDataSchema(publicTokenSchema);

/**
 * Names a table cannot take: the static segments of the `/api/database`
 * routes, matched before `/:table`.
 */
export const RESERVED_TABLE_NAMES = [
  'schemas',
  'migrations',
  'environments',
  'jobs',
  'public-token',
  'batch',
  'events',
] as const;

/** REST contract of the `/api/database` routes (spec §10.1). */
export const databaseContract = defineRouteGroup({
  prefix: '/api/database',
  tag: 'Database',
  routes: {
    pushSchemas: defineRoute({
      method: 'PUT',
      path: '/schemas',
      summary: 'Push the tables of the configuration',
      description:
        'Classifies each change (spec §5.2). `dryRun` only reports; `force` applies an incompatible change and needs `databaseSchema:admin`.',
      schemas: {
        body: z.object({
          tables: z.array(tableDefinitionSchema),
          /** Declarative migrations of `database.migrationsDir`, in order (spec §5.5.1). */
          migrations: z.optional(z.array(pushedMigrationSchema)),
          /**
           * Trusted end-user token issuers (`database.auth.jwt`, spec §9.7).
           * Omitted: the environment trusts none.
           */
          auth: z.optional(
            z.object({
              jwt: z.array(
                z.object({
                  jwksURL: z.string(),
                  issuer: z.string(),
                  audience: z.string(),
                })
              ),
            })
          ),
          dryRun: z.optional(z.boolean()),
          force: z.optional(z.boolean()),
        }),
        response: {
          200: responseDataSchema(
            z.object({
              reports: z.array(schemaChangeReportSchema),
              applied: z.boolean(),
              /** Migrations written as a function, for the CLI to run now. */
              functionMigrations: z.optional(z.array(databaseMigrationSchema)),
            })
          ),
        },
      },
    }),
    getTables: defineRoute({
      method: 'GET',
      path: '/schemas',
      summary: 'List the tables of the session environment',
      schemas: {
        response: {
          200: responseDataSchema(
            z.object({ tables: z.array(databaseTableSchema) })
          ),
        },
      },
    }),
    getTable: defineRoute({
      method: 'GET',
      path: '/schemas/:table',
      summary: 'Get one table',
      schemas: {
        params: tableParamsSchema,
        response: { 200: tableResponseSchema },
      },
    }),
    getTableVersions: defineRoute({
      method: 'GET',
      path: '/schemas/:table/versions',
      summary: 'List the schema versions of a table',
      schemas: {
        params: tableParamsSchema,
        response: {
          200: responseDataSchema(
            z.object({ versions: z.array(tableVersionSchema) })
          ),
        },
      },
    }),
    closePreviousVersion: defineRoute({
      method: 'POST',
      path: '/schemas/:table/versions/close',
      summary: 'Stop serving version N-1 of a table',
      schemas: {
        params: tableParamsSchema,
        body: z.object({ version: z.number() }),
        response: { 200: tableResponseSchema },
      },
    }),
    truncateTable: defineRoute({
      method: 'POST',
      path: '/schemas/:table/truncate',
      summary: 'Delete every record of a table',
      schemas: {
        params: tableParamsSchema,
        body: z.object(destructiveConfirmationShape),
        response: { 200: deletedCountResponseSchema },
      },
    }),
    deleteTable: defineRoute({
      method: 'DELETE',
      path: '/schemas/:table',
      summary: 'Delete an archived table and its records',
      schemas: {
        params: tableParamsSchema,
        querystring: z.object(destructiveConfirmationShape),
        response: { 200: deletedCountResponseSchema },
      },
    }),
    getMigrations: defineRoute({
      method: 'GET',
      path: '/migrations',
      summary: 'List the schema migrations of the session environment',
      schemas: {
        querystring: z.object({
          table: z.optional(z.string()),
          status: z.optional(repeatableQueryValueSchema),
        }),
        response: {
          200: responseDataSchema(
            z.object({ migrations: z.array(databaseMigrationSchema) })
          ),
        },
      },
    }),
    controlMigration: defineRoute({
      method: 'POST',
      path: '/migrations/:migrationId/:action',
      summary: 'Run, pause, resume or revert a schema migration',
      description:
        '`revert` undoes an applied declarative migration whose steps all have an inverse, outside production and when no other environment applied it (spec §5.6).',
      schemas: {
        params: z.object({
          migrationId: z.string(),
          action: z.enum(['run', 'pause', 'resume', 'revert']),
        }),
        response: {
          200: responseDataSchema(
            z.object({ migration: databaseMigrationSchema })
          ),
        },
      },
    }),
    getMigrationRecords: defineRoute({
      method: 'GET',
      path: '/migrations/:migrationId/records',
      summary: 'Records a function migration has not processed yet',
      description:
        'In id order after `cursor`, with every locale, for `intlayer db migrate` (spec §5.5.3).',
      schemas: {
        params: z.object({ migrationId: z.string() }),
        querystring: z.object({
          cursor: z.optional(z.string()),
          limit: z.optional(z.string()),
        }),
        response: {
          200: responseDataSchema(
            z.object({
              records: z.array(
                z.object({
                  _id: z.string(),
                  data: jsonObjectSchema,
                  sourceLocale: localeSchema,
                })
              ),
              cursor: z.nullable(z.string()),
            })
          ),
        },
      },
    }),
    writeMigrationRecords: defineRoute({
      method: 'POST',
      path: '/migrations/:migrationId/records',
      summary: 'Write records transformed by a function migration',
      description:
        'Each record is checked against the new schema; one that fails keeps its content and is marked invalid.',
      schemas: {
        params: z.object({ migrationId: z.string() }),
        body: z.object({
          records: z
            .array(z.object({ _id: z.string(), data: jsonObjectSchema }))
            .check(z.maxLength(500)),
        }),
        response: {
          200: responseDataSchema(
            z.object({ migration: databaseMigrationSchema })
          ),
        },
      },
    }),
    finishMigration: defineRoute({
      method: 'POST',
      path: '/migrations/:migrationId/finish',
      summary: 'End a function migration and reopen its table',
      schemas: {
        params: z.object({ migrationId: z.string() }),
        response: {
          200: responseDataSchema(
            z.object({ migration: databaseMigrationSchema })
          ),
        },
      },
    }),
    streamEvents: defineRoute({
      method: 'GET',
      path: '/events',
      summary: 'Progress of jobs and migrations (server-sent events stream)',
      description:
        'Pushes `{ type: "job", job }` and `{ type: "migration", migration }` for the session environment as they change (spec §7.5, §11.1).',
      schemas: {},
    }),
    getEnvironmentsOverview: defineRoute({
      method: 'GET',
      path: '/environments',
      summary: 'Compare the tables of every environment of the project',
      schemas: {
        response: {
          200: responseDataSchema(
            z.object({
              environments: z.array(environmentDatabaseOverviewSchema),
            })
          ),
        },
      },
    }),
    getPublicToken: defineRoute({
      method: 'GET',
      path: '/public-token',
      summary: 'Get the public token of the session environment',
      schemas: { response: { 200: publicTokenResponseSchema } },
    }),
    rotatePublicToken: defineRoute({
      method: 'POST',
      path: '/public-token/rotate',
      summary: 'Replace the public token of the session environment',
      schemas: { response: { 200: publicTokenResponseSchema } },
    }),
    getJobs: defineRoute({
      method: 'GET',
      path: '/jobs',
      summary: 'List the background jobs of the session environment',
      schemas: {
        querystring: z.object({
          table: z.optional(z.string()),
          type: z.optional(repeatableQueryValueSchema),
          /** `true`: queued, running and paused jobs only. */
          active: z.optional(z.enum(['true', 'false'])),
        }),
        response: {
          200: responseDataSchema(
            z.object({ jobs: z.array(databaseJobSchema) })
          ),
        },
      },
    }),
    getJob: defineRoute({
      method: 'GET',
      path: '/jobs/:jobId',
      summary: 'Get the progress of a background job',
      schemas: {
        params: z.object({ jobId: z.string() }),
        response: { 200: jobResponseSchema },
      },
    }),
    controlJob: defineRoute({
      method: 'POST',
      path: '/jobs/:jobId/:action',
      summary: 'Pause, resume or cancel a background job',
      schemas: {
        params: z.object({
          jobId: z.string(),
          action: z.enum(['pause', 'resume', 'cancel']),
        }),
        response: { 200: jobResponseSchema },
      },
    }),
    runBatch: defineRoute({
      method: 'POST',
      path: '/batch',
      summary: 'Run atomic writes on several tables',
      schemas: {
        body: z.object({ operations: z.array(batchOperationSchema) }),
        response: {
          200: responseDataSchema(
            z.object({
              results: z.array(jsonObjectSchema),
              dateFields: dateFieldsSchema,
            })
          ),
        },
      },
    }),
    queryRecords: defineRoute({
      method: 'POST',
      path: '/:table/records/query',
      summary: 'List the records of a table',
      schemas: {
        params: tableParamsSchema,
        body: recordQuerySchema,
        response: { 200: recordPageResponseSchema },
      },
    }),
    getRecord: defineRoute({
      method: 'GET',
      path: '/:table/records/:recordId',
      summary: 'Get one record',
      schemas: {
        params: recordParamsSchema,
        querystring: z.object(readQueryShape),
        response: { 200: recordResponseSchema },
      },
    }),
    insertRecords: defineRoute({
      method: 'POST',
      path: '/:table/records',
      summary: 'Insert one or several records',
      schemas: {
        params: tableParamsSchema,
        body: z.object({
          records: z.array(jsonObjectSchema).check(z.minLength(1)),
          options: z.optional(writeOptionsSchema),
        }),
        response: {
          200: responseDataSchema(z.object({ ids: z.array(z.string()) })),
        },
      },
    }),
    updateRecord: defineRoute({
      method: 'PATCH',
      path: '/:table/records/:recordId',
      summary: 'Update the fields of a record',
      description:
        'With `expectedUpdatedAt`, refused with 412 `RECORD_MODIFIED` when the record changed since.',
      schemas: {
        params: recordParamsSchema,
        body: z.object({
          patch: jsonObjectSchema,
          options: z.optional(
            z.object({
              locale: z.optional(localeSchema),
              expectedUpdatedAt: z.optional(dateTimeSchema),
            })
          ),
        }),
        response: { 200: recordResponseSchema },
      },
    }),
    deleteRecord: defineRoute({
      method: 'DELETE',
      path: '/:table/records/:recordId',
      summary: 'Delete a record',
      schemas: {
        params: recordParamsSchema,
        response: { 200: deletedCountResponseSchema },
      },
    }),
    deleteRecords: defineRoute({
      method: 'POST',
      path: '/:table/records/delete',
      summary: 'Delete several records',
      schemas: {
        params: tableParamsSchema,
        body: z.object({ ids: z.array(z.string()).check(z.minLength(1)) }),
        response: { 200: deletedCountResponseSchema },
      },
    }),
    getRecordReferences: defineRoute({
      method: 'GET',
      path: '/:table/records/:recordId/references',
      summary: 'List the records referencing a record',
      schemas: {
        params: recordParamsSchema,
        response: {
          200: responseDataSchema(
            z.object({ references: z.array(incomingReferenceGroupSchema) })
          ),
        },
      },
    }),
    getRecordVariants: defineRoute({
      method: 'GET',
      path: '/:table/records/:recordId/variants',
      summary: 'List the variants of a record',
      schemas: {
        params: recordParamsSchema,
        response: {
          200: responseDataSchema(
            z.object({
              variants: z.array(databaseVariantSchema),
              dateFields: dateFieldsSchema,
            })
          ),
        },
      },
    }),
    upsertRecordVariant: defineRoute({
      method: 'PUT',
      path: '/:table/records/:recordId/variants/:variantKey',
      summary: 'Create or update a variant of a record',
      schemas: {
        params: recordVariantParamsSchema,
        body: z.object({
          variant: variantValueSchema,
          data: jsonObjectSchema,
          options: z.optional(writeOptionsSchema),
        }),
        response: {
          200: responseDataSchema(
            z.object({
              variant: databaseVariantSchema,
              dateFields: dateFieldsSchema,
            })
          ),
        },
      },
    }),
    deleteRecordVariant: defineRoute({
      method: 'DELETE',
      path: '/:table/records/:recordId/variants/:variantKey',
      summary: 'Delete a variant of a record',
      schemas: {
        params: recordVariantParamsSchema,
        response: {
          200: responseDataSchema(z.object({ deleted: z.boolean() })),
        },
      },
    }),
    promoteRecordVariant: defineRoute({
      method: 'POST',
      path: '/:table/records/:recordId/variants/:variantKey/promote',
      summary: 'Apply a variant to its base record',
      schemas: {
        params: recordVariantParamsSchema,
        response: { 200: recordResponseSchema },
      },
    }),
    getTableVariants: defineRoute({
      method: 'GET',
      path: '/:table/variants',
      summary: 'List the variants used in a table',
      schemas: {
        params: tableParamsSchema,
        response: {
          200: responseDataSchema(
            z.object({ variants: z.array(tableVariantSummarySchema) })
          ),
        },
      },
    }),
    runTableVariantAction: defineRoute({
      method: 'POST',
      path: '/:table/variants/:variantKey/:action',
      summary: 'Promote or delete a variant on every record of a table',
      schemas: {
        params: z.object({
          table: z.string(),
          variantKey: z.string(),
          action: z.enum(['promote', 'delete']),
        }),
        body: z.object({
          /** Key of the variant, typed by the user. */
          confirmVariantKey: z.string(),
        }),
        response: { 200: jobResponseSchema },
      },
    }),
    translateRecords: defineRoute({
      method: 'POST',
      path: '/:table/translate',
      summary: 'Translate records with Auto-fill',
      description:
        'Without `recordIds`, translates the whole table. `dryRun` returns the estimate only (spec §6.6).',
      schemas: {
        params: tableParamsSchema,
        body: z.object({
          recordIds: z.optional(z.array(z.string())),
          fields: z.optional(z.array(z.string())),
          locales: z.optional(z.array(localeSchema)),
          /** Also retranslate the values written by hand. */
          overwriteManual: z.optional(z.boolean()),
          dryRun: z.optional(z.boolean()),
        }),
        response: {
          200: responseDataSchema(
            z.object({
              estimate: translationEstimateSchema,
              job: z.nullable(databaseJobSchema),
            })
          ),
        },
      },
    }),
    exportRecords: defineRoute({
      method: 'GET',
      path: '/:table/export',
      summary: 'Export records of a table',
      schemas: {
        params: tableParamsSchema,
        querystring: z.object({
          ids: z.optional(repeatableQueryValueSchema),
          locale: z.optional(localeSchema),
        }),
        response: {
          200: responseDataSchema(
            z.object({
              records: z.array(databaseRecordSchema),
              dateFields: dateFieldsSchema,
            })
          ),
        },
      },
    }),
    importRecords: defineRoute({
      method: 'POST',
      path: '/:table/import',
      summary: 'Import records into a table',
      description:
        '`upsert` keeps the other records; `replace` empties the table first and needs `databaseRecord:admin`.',
      schemas: {
        params: tableParamsSchema,
        body: z.object({
          mode: z.enum(['upsert', 'replace']),
          records: z.array(jsonObjectSchema),
        }),
        response: { 200: jobResponseSchema },
      },
    }),
  },
});

/** Storage of the session organization (spec §6.6). */
export const organizationStorageContract = defineRouteGroup({
  prefix: '/api/organization/storage',
  tag: 'Database',
  routes: {
    getOrganizationStorage: defineRoute({
      method: 'GET',
      path: '/',
      summary: 'Get the storage used by the organization',
      schemas: {
        response: { 200: responseDataSchema(organizationStorageSchema) },
      },
    }),
  },
});

/** Read and owner-write routes of the public token (spec §10.2.6, §10.2.8). */
export const publicDatabaseContract = defineRouteGroup({
  prefix: '/api/public/database',
  tag: 'Database',
  routes: {
    queryPublicRecords: defineRoute({
      method: 'GET',
      path: '/:table/records',
      summary: 'List the public records of a table',
      schemas: {
        params: tableParamsSchema,
        /** `query`: JSON of the list, so the response stays cacheable. */
        querystring: z.object({ query: z.optional(z.string()) }),
        response: { 200: recordPageResponseSchema },
      },
    }),
    getPublicRecord: defineRoute({
      method: 'GET',
      path: '/:table/records/:recordId',
      summary: 'Get one public record',
      schemas: {
        params: recordParamsSchema,
        querystring: z.object(readQueryShape),
        response: { 200: recordResponseSchema },
      },
    }),
    insertOwnedRecords: defineRoute({
      method: 'POST',
      path: '/:table/records',
      summary: 'Insert records owned by the end user',
      schemas: {
        params: tableParamsSchema,
        body: z.object({
          records: z.array(jsonObjectSchema).check(z.minLength(1)),
          options: z.optional(writeOptionsSchema),
        }),
        response: {
          200: responseDataSchema(z.object({ ids: z.array(z.string()) })),
        },
      },
    }),
    updateOwnedRecord: defineRoute({
      method: 'PATCH',
      path: '/:table/records/:recordId',
      summary: 'Update a record owned by the end user',
      schemas: {
        params: recordParamsSchema,
        body: z.object({
          patch: jsonObjectSchema,
          options: z.optional(
            z.object({
              locale: z.optional(localeSchema),
              expectedUpdatedAt: z.optional(dateTimeSchema),
            })
          ),
        }),
        response: { 200: recordResponseSchema },
      },
    }),
    deleteOwnedRecord: defineRoute({
      method: 'DELETE',
      path: '/:table/records/:recordId',
      summary: 'Delete a record owned by the end user',
      schemas: {
        params: recordParamsSchema,
        response: { 200: deletedCountResponseSchema },
      },
    }),
    runOwnedBatch: defineRoute({
      method: 'POST',
      path: '/batch',
      summary: 'Run atomic writes on records owned by the end user',
      schemas: {
        body: z.object({ operations: z.array(batchOperationSchema) }),
        response: {
          200: responseDataSchema(
            z.object({
              results: z.array(jsonObjectSchema),
              dateFields: dateFieldsSchema,
            })
          ),
        },
      },
    }),
  },
});

/** Route definitions of the `/api/database` group, by name. */
export type DatabaseRoutes = (typeof databaseContract)['routes'];
/** Route definitions of the `/api/organization/storage` group, by name. */
export type OrganizationStorageRoutes =
  (typeof organizationStorageContract)['routes'];
/** Route definitions of the `/api/public/database` group, by name. */
export type PublicDatabaseRoutes = (typeof publicDatabaseContract)['routes'];

export type TranslationStatusAPI = z.output<typeof translationStatusSchema>;
export type TranslationStateAPI = z.output<typeof translationStateSchema>;
export type RecordActorAPI = z.output<typeof recordActorSchema>;
export type DatabaseRecordAPI = Omit<
  z.output<typeof databaseRecordSchema>,
  'included'
> & { included?: Record<string, DatabaseIncludedRelationAPI> };
export type DatabaseVariantAPI = z.output<typeof databaseVariantSchema>;
export type DatabaseTableOptionsAPI = z.output<typeof tableOptionsSchema>;
export type DatabaseTableDefinitionAPI = z.output<typeof tableDefinitionSchema>;
export type DatabaseTableStatus = z.output<typeof tableStatusSchema>;
export type DatabaseTableStorage = z.output<typeof tableStorageSchema>;
export type DatabaseTableAPI = z.output<typeof databaseTableSchema>;
export type DatabaseTableVersionAPI = z.output<typeof tableVersionSchema>;
export type SchemaChangeReportAPI = z.output<typeof schemaChangeReportSchema>;
export type DatabaseMigrationAPI = z.output<typeof databaseMigrationSchema>;
export type PushedMigrationAPI = z.output<typeof pushedMigrationSchema>;
export type DatabaseJobType = z.output<typeof databaseJobTypeSchema>;
export type DatabaseJobAPI = z.output<typeof databaseJobSchema>;
export type IncomingReferenceGroupAPI = z.output<
  typeof incomingReferenceGroupSchema
>;
export type TranslationEstimateAPI = z.output<typeof translationEstimateSchema>;
export type TableVariantSummaryAPI = z.output<typeof tableVariantSummarySchema>;
export type EnvironmentDatabaseOverviewAPI = z.output<
  typeof environmentDatabaseOverviewSchema
>;
export type PublicTokenAPI = z.output<typeof publicTokenSchema>;
export type OrganizationStorageAPI = z.output<typeof organizationStorageSchema>;
export type DatabaseDateFields = z.output<typeof dateFieldsSchema>;

export type PushSchemasBody = RouteBodyInput<DatabaseRoutes['pushSchemas']>;
export type PushSchemasResult = ResponseData<{
  reports: SchemaChangeReportAPI[];
  applied: boolean;
  functionMigrations?: DatabaseMigrationAPI[];
}>;
export type GetTablesResult = ResponseData<{ tables: DatabaseTableAPI[] }>;
export type TableParams = RouteParams<DatabaseRoutes['getTable']>;
export type GetTableResult = ResponseData<{ table: DatabaseTableAPI }>;
export type GetTableVersionsResult = ResponseData<{
  versions: DatabaseTableVersionAPI[];
}>;
export type ClosePreviousVersionBody = RouteBodyInput<
  DatabaseRoutes['closePreviousVersion']
>;
export type DestructiveTableConfirmation = RouteBodyInput<
  DatabaseRoutes['truncateTable']
>;
export type DeletedCountResult = ResponseData<{ deleted: number }>;
export type GetMigrationsParams = RouteQuerystring<
  DatabaseRoutes['getMigrations']
>;
export type GetMigrationsResult = ResponseData<{
  migrations: DatabaseMigrationAPI[];
}>;
export type ControlMigrationParams = RouteParams<
  DatabaseRoutes['controlMigration']
>;
export type ControlMigrationResult = ResponseData<{
  migration: DatabaseMigrationAPI;
}>;
export type MigrationRecordsParams = RouteParams<
  DatabaseRoutes['getMigrationRecords']
>;
export type GetMigrationRecordsQuery = RouteQuerystring<
  DatabaseRoutes['getMigrationRecords']
>;
export type GetMigrationRecordsResult = ResponseData<{
  records: {
    _id: string;
    data: Record<string, unknown>;
    sourceLocale: DatabaseRecordAPI['sourceLocale'];
  }[];
  cursor: string | null;
}>;
export type WriteMigrationRecordsBody = RouteBodyInput<
  DatabaseRoutes['writeMigrationRecords']
>;
/** One event of `GET /api/database/events`. */
export type DatabaseEventAPI =
  | { type: 'job'; job: DatabaseJobAPI }
  | { type: 'migration'; migration: DatabaseMigrationAPI };
export type MigrationResult = ResponseData<{
  migration: DatabaseMigrationAPI;
}>;
export type GetEnvironmentsOverviewResult = ResponseData<{
  environments: EnvironmentDatabaseOverviewAPI[];
}>;
export type PublicTokenResult = ResponseData<PublicTokenAPI>;
export type GetJobsParams = RouteQuerystring<DatabaseRoutes['getJobs']>;
export type GetJobsResult = ResponseData<{ jobs: DatabaseJobAPI[] }>;
export type ControlJobParams = RouteParams<DatabaseRoutes['controlJob']>;
export type JobResult = ResponseData<{ job: DatabaseJobAPI }>;
export type RunBatchBody = RouteBodyInput<DatabaseRoutes['runBatch']>;
export type RunBatchResult = ResponseData<{
  results: Record<string, unknown>[];
  dateFields: DatabaseDateFields;
}>;
export type RecordParams = RouteParams<DatabaseRoutes['getRecord']>;
export type RecordQueryBody = RouteBodyInput<DatabaseRoutes['queryRecords']>;
export type RecordPageResult = ResponseData<{
  records: DatabaseRecordAPI[];
  cursor: string | null;
  dateFields: DatabaseDateFields;
}>;
export type GetRecordQuery = RouteQuerystring<DatabaseRoutes['getRecord']>;
export type RecordResult = ResponseData<{
  record: DatabaseRecordAPI;
  dateFields: DatabaseDateFields;
}>;
export type InsertRecordsBody = RouteBodyInput<DatabaseRoutes['insertRecords']>;
export type InsertRecordsResult = ResponseData<{ ids: string[] }>;
export type UpdateRecordBody = RouteBodyInput<DatabaseRoutes['updateRecord']>;
export type DeleteRecordsBody = RouteBodyInput<DatabaseRoutes['deleteRecords']>;
export type GetRecordReferencesResult = ResponseData<{
  references: IncomingReferenceGroupAPI[];
}>;
export type GetRecordVariantsResult = ResponseData<{
  variants: DatabaseVariantAPI[];
  dateFields: DatabaseDateFields;
}>;
export type RecordVariantParams = RouteParams<
  DatabaseRoutes['upsertRecordVariant']
>;
export type UpsertRecordVariantBody = RouteBodyInput<
  DatabaseRoutes['upsertRecordVariant']
>;
export type UpsertRecordVariantResult = ResponseData<{
  variant: DatabaseVariantAPI;
  dateFields: DatabaseDateFields;
}>;
export type DeleteRecordVariantResult = ResponseData<{ deleted: boolean }>;
export type GetTableVariantsResult = ResponseData<{
  variants: TableVariantSummaryAPI[];
}>;
export type TableVariantActionParams = RouteParams<
  DatabaseRoutes['runTableVariantAction']
>;
export type TableVariantActionBody = RouteBodyInput<
  DatabaseRoutes['runTableVariantAction']
>;
export type TranslateRecordsBody = RouteBodyInput<
  DatabaseRoutes['translateRecords']
>;
export type TranslateRecordsResult = ResponseData<{
  estimate: TranslationEstimateAPI;
  job: DatabaseJobAPI | null;
}>;
export type ExportRecordsQuery = RouteQuerystring<
  DatabaseRoutes['exportRecords']
>;
export type ExportRecordsResult = ResponseData<{
  records: DatabaseRecordAPI[];
  dateFields: DatabaseDateFields;
}>;
export type ImportRecordsBody = RouteBodyInput<DatabaseRoutes['importRecords']>;
export type GetOrganizationStorageResult = ResponseData<OrganizationStorageAPI>;
