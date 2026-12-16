import type { DatabaseAPI } from '@intlayer/api';
import { databaseContract } from '@intlayer/backend-contract/database';
import { z } from 'zod/mini';
import { authSchema, fail, ok } from './api';
import { type APIToolsOptions, getAuthenticatedAPI } from './apiAuth';
import type { McpServer } from './docs';

const { routes } = databaseContract;
const queryFields = routes.queryRecords.schemas.body.shape;
const toolArguments = z.looseObject(authSchema);
const readOnly = { readOnlyHint: true, openWorldHint: false };
const destructive = { readOnlyHint: false, destructiveHint: true };
const table = z.string().check(z.regex(/^[a-zA-Z][a-zA-Z0-9_]{0,63}$/));
const recordId = z.string().check(z.regex(/^[A-Za-z0-9_-]{1,64}$/));
const recordTarget = { table, recordId };
const fields = z.record(z.string(), z.unknown());
const locale = z.optional(z.string().check(z.minLength(1)));
const variantValue = z.union([
  z.string(),
  z.record(z.string(), z.union([z.string(), z.number()])),
]);

// The contract's custom locale and JSON types need concrete JSON schemas
// for tools/list. Parse the wire values with the contract before sending.
const readFields = {
  locale,
  fallbackLocale: locale,
  select: queryFields.select,
  withTranslationStatus: queryFields.withTranslationStatus,
  include: z.optional(fields),
  variant: z.optional(z.union([variantValue, z.array(variantValue)])),
};

/**
 * Registers database tools scoped to the caller's project and environment.
 * Table discovery needs `databaseSchema:read`. Record operations use
 * `databaseRecord:read`, `databaseRecord:write` or, for bulk deletion,
 * `databaseRecord:admin`.
 */
export const loadDatabaseTools = (
  server: McpServer,
  options: APIToolsOptions = {}
): void => {
  /** Validate tool arguments and keep credentials out of database requests. */
  const register = <Shape extends Record<string, z.ZodMiniType>>(
    name: string,
    description: string,
    shape: Shape,
    annotations: { readOnlyHint: boolean; destructiveHint?: boolean },
    execute: (
      database: DatabaseAPI,
      input: z.output<z.ZodMiniObject<Shape>>
    ) => Promise<{ data: unknown }>
  ) => {
    const schema = z.strictObject(shape);

    server.registerTool(
      `intlayer-database-${name}`,
      { description, inputSchema: { ...authSchema, ...shape }, annotations },
      async (parameters: unknown) => {
        try {
          const { clientId, clientSecret, ...input } =
            toolArguments.parse(parameters);
          const validatedInput = schema.parse(input);
          const api = await getAuthenticatedAPI(
            { clientId, clientSecret },
            options
          );
          const result = await execute(api.database, validatedInput);

          return ok(result.data);
        } catch (error) {
          return fail(`Database ${name}`, error);
        }
      }
    );
  };

  register(
    'list-tables',
    'List Intlayer Database tables, their status and record counts. Requires databaseSchema:read. Use intlayer-database-get-table for the field schema.',
    {},
    readOnly,
    async (database) => {
      const { data } = await database.getTables();
      const tables = data?.tables.map(
        ({ name, description, status, recordCount }) => ({
          name,
          description,
          status,
          recordCount,
        })
      );

      return { data: { tables } };
    }
  );

  register(
    'get-table',
    'Inspect a table schema, required fields, translations and relations before writing records.',
    { table },
    readOnly,
    (database, { table }) => database.getTable(table)
  );

  register(
    'list-records',
    'List Intlayer Database records with filters, sorting and field selection. Example: {"table":"blogPost","where":{"title":{"contains":"hello"}},"locale":"en","orderBy":{"_updatedAt":"desc"}}. Omit locale for all translations. Use each _id as recordId. Pass the returned cursor for the next page, until null.',
    {
      table,
      ...readFields,
      where: z.optional(fields),
      filterLocale: locale,
      sortLocale: locale,
      orderBy: queryFields.orderBy,
      limit: z.optional(queryFields.limit.def.innerType.check(z.int())),
      cursor: queryFields.cursor,
    },
    readOnly,
    (database, { table, ...query }) =>
      database.queryRecords(
        table,
        routes.queryRecords.schemas.body.parse(query)
      )
  );

  register(
    'get-record',
    'Read a record by its _id. Omit locale for all translations. Keep updatedAt for a subsequent update.',
    { ...recordTarget, ...readFields },
    readOnly,
    (
      database,
      {
        table,
        recordId,
        select,
        withTranslationStatus,
        variant,
        include,
        ...query
      }
    ) =>
      database.getRecord(
        table,
        recordId,
        routes.getRecord.schemas.querystring.parse({
          ...query,
          select: select?.join(','),
          withTranslationStatus: withTranslationStatus?.toString(),
          variant: JSON.stringify(variant),
          include: JSON.stringify(include),
        })
      )
  );

  register(
    'insert-records',
    'Create one or more records and return their IDs. Provide field values in records, e.g. {"table":"tag","records":[{"label":"Bonjour"}],"locale":"fr"}.',
    { table, records: z.array(fields).check(z.minLength(1)), locale },
    { readOnlyHint: false, destructiveHint: false },
    (database, { table, records, ...options }) =>
      database.insertRecords(
        table,
        routes.insertRecords.schemas.body.parse({ records, options })
      )
  );

  register(
    'update-record',
    'Patch only the supplied fields of a base record. Set locale to edit one translation. Pass the last read updatedAt as expectedUpdatedAt to prevent overwriting concurrent edits.',
    {
      ...recordTarget,
      patch: fields.check(
        z.refine(
          (value) => Object.keys(value).length > 0,
          'Provide at least one field to update.'
        )
      ),
      locale,
      expectedUpdatedAt: z.optional(z.iso.datetime({ offset: true })),
    },
    destructive,
    (database, { table, recordId, patch, ...options }) =>
      database.updateRecord(
        table,
        recordId,
        routes.updateRecord.schemas.body.parse({ patch, options })
      )
  );

  register(
    'get-record-references',
    'Check incoming references before deleting a record. Shows affected records and delete policies (restrict, cascade or unlink).',
    recordTarget,
    readOnly,
    (database, { table, recordId }) =>
      database.getRecordReferences(table, recordId)
  );

  register(
    'delete-record',
    'Permanently delete one record by _id. Check intlayer-database-get-record-references first for cascading effects.',
    recordTarget,
    destructive,
    (database, { table, recordId }) => database.deleteRecord(table, recordId)
  );

  register(
    'delete-records',
    'Permanently delete multiple records by explicit IDs. Requires databaseRecord:admin. Check references first for cascading effects.',
    { table, ids: z.array(recordId).check(z.minLength(1)) },
    destructive,
    (database, { table, ids }) => database.deleteRecords(table, { ids })
  );
};
