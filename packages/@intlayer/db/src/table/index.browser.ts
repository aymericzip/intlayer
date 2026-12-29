/**
 * `@intlayer/db/table`, browser and native implementation, selected by the
 * `browser` and `react-native` export conditions.
 */
import { createDB } from '../client/createDB.browser';
import { createDefaultClient } from '../client/defaultClient';
import { callRemoteFunction } from '../client/remoteFunctions';
import { createDatabaseExportFactory } from '../client/table';

/** Default client: reads of `publicRead` tables, writes under an `owner` rule. */
export const db = /* @__PURE__ */ createDefaultClient(createDB);

/** Named export of `@intlayer/db`, whose `.db` functions are requests to `createDBHandler`. */
export const createDatabaseExport = /* @__PURE__ */ createDatabaseExportFactory(
  db,
  callRemoteFunction
);
