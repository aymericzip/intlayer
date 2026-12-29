/**
 * `@intlayer/db/table`, server implementation: what the generated
 * `.intlayer/main/database_tables` entry imports. Applications import from
 * `@intlayer/db`.
 */
import { createDB } from '../client/createDB';
import { createDefaultClient } from '../client/defaultClient';
import { callLocalFunction } from '../client/serverFunctions';
import { createDatabaseExportFactory } from '../client/table';

/** Default client: every operation, with the project access key. */
export const db = /* @__PURE__ */ createDefaultClient(createDB);

/** Named export of `@intlayer/db`, whose `.db` functions run in the process. */
export const createDatabaseExport = /* @__PURE__ */ createDatabaseExportFactory(
  db,
  callLocalFunction
);

export type { DatabaseExport } from '../client/table';
