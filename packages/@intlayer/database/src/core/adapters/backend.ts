import { getConfiguration } from 'intlayer';
import { adapter } from '../adapter';
import { ConnectivityError } from '../errors/connectivity';

// @ts-expect-error : tmp
export class IntlayerBackend extends adapter {
  constructor(options: { backendUrl?: string }) {
    super();
    if (options.backendUrl === undefined) {
      const configuration = getConfiguration();
      if (configuration.editor.backendURL === undefined) {
        throw new ConnectivityError(
          'missing_backend',
          'To use the database you must configure a backend in the configuration at editor.backendUrl'
        );
      } else {
        options.backendUrl = configuration.editor.backendURL;
      }
    }
  }
}

export function createDB() {
  const { insert, push, get } = new IntlayerBackend({});
  return { insert, push, get };
}

// https://zod.dev/json-schema
// We would take a zod schema and share it to the backend trough z.toJSONSchema(), name
// Recompile it from that json on the backend with z.fromJSONSchema()
// Backend generate a hash from that json schema, store the data properly

// insert(table, doc)
// get(table, id)
// delete(table, id)
