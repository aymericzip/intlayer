import { formatFieldLabel } from '@intlayer/design-system/utils';

/** System columns keep their technical names only in queries. */
export const formatColumnLabel = (column: string) =>
  column === '_id' ? 'ID' : formatFieldLabel(column.replace(/^_/, ''));
