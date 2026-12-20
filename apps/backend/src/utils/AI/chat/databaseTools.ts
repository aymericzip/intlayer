import { prepareRecordInsertion } from '@controllers/databaseRecord.controller';
import { type Tool, tool } from '@intlayer/ai';
import type { PlainObject } from '@intlayer/db/core';
import type { Locale } from '@intlayer/types/allLocales';
import {
  getTableDocument,
  listTableDocuments,
} from '@services/database/databaseTable.service';
import { mapDatabaseTableToAPI } from '@utils/mapper/database';
import { z } from 'zod/mini';
import type { FeatureToolsContext } from './flagTools';
import { shapeToJsonSchema } from './mcpInProcessTools';
import { runTool } from './toolHelpers';

const tableShape = { table: z.string() };

/** Most records the user can review in one approval. */
const MAX_INSERTED_RECORDS = 100;

const insertRecordsShape = {
  ...tableShape,
  records: z
    .array(z.record(z.string(), z.unknown()))
    .check(z.minLength(1), z.maxLength(MAX_INSERTED_RECORDS)),
  locale: z.optional(z.string()),
};

/**
 * Chat tools of Intlayer Database, in the session project and environment.
 *
 * @param context - Session of the chat and builder of the tools that write.
 */
export const createDatabaseTools = ({
  getContext,
  createChangeTool,
}: FeatureToolsContext): Record<string, Tool<any, any>> => ({
  list_database_tables: tool({
    description: 'List the Intlayer Database tables and their record counts.',
    inputSchema: shapeToJsonSchema({}),
    execute: async (): Promise<string> =>
      runTool(async () => {
        const { scope, assertPermission } = getContext();

        assertPermission('databaseSchema:read');

        return (await listTableDocuments(scope))
          .map(mapDatabaseTableToAPI)
          .map(({ name, description, status, recordCount }) => ({
            name,
            description,
            status,
            recordCount,
          }));
      }),
  }),

  get_database_table: tool({
    description:
      'Read the schema of a table: fields, required values, translations and relations. Always read it before inserting records.',
    inputSchema: shapeToJsonSchema(tableShape),
    execute: async (params): Promise<string> =>
      runTool(async () => {
        const { table } = z.object(tableShape).parse(params);
        const { scope, assertPermission } = getContext();

        assertPermission('databaseSchema:read', { name: table });

        return mapDatabaseTableToAPI(await getTableDocument(scope, table));
      }),
  }),

  insert_database_records: createChangeTool(
    'insert_database_records',
    `Insert up to ${MAX_INSERTED_RECORDS} records in a table. \`locale\` is the locale of the translatable values.`,
    insertRecordsShape,
    async ({ table, records, locale }) => {
      const insert = await prepareRecordInsertion(
        getContext(),
        table,
        records as PlainObject[],
        locale ? { locale: locale as Locale } : {}
      );

      return {
        preview: { rows: records },
        apply: async () => ({ ids: await insert() }),
      };
    }
  ),
});
