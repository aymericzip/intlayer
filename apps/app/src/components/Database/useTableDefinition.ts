import type { DatabaseTableAPI } from '@intlayer/backend-contract/database';
import type { TableField, TableSchemaAnalysis } from '@intlayer/db/core';
import { useGetDatabaseTable } from '@intlayer/design-system/api';
import { useMemo } from 'react';
import { analyzeTable, getTopLevelFields } from './utils/tableFields';

/** A table with its analyzed fields. */
export type TableDefinitionState = {
  table: DatabaseTableAPI;
  analysis: TableSchemaAnalysis;
  /** Top-level fields: grid columns and form fields. */
  fields: TableField[];
};

/**
 * Loads a table and analyzes its JSON Schema once per version.
 *
 * @param tableName - Name of the table, from the URL.
 */
export const useTableDefinition = (tableName: string) => {
  const query = useGetDatabaseTable(tableName);
  const table = query.data?.data?.table;

  const definition = useMemo((): TableDefinitionState | undefined => {
    if (!table) return undefined;

    const analysis = analyzeTable(table);

    return { table, analysis, fields: getTopLevelFields(analysis) };
  }, [table]);

  return { query, definition };
};
