import type { CreateDBOptions } from './createDB';
import type { DBClient } from './types';

/**
 * Shared by the copies of the package one process may load (ES module and
 * CommonJS).
 */
const STATE_KEY = Symbol.for('intlayer.db.defaultClient');

type DefaultClientState = { options: CreateDBOptions; client?: DBClient };

const getState = (): DefaultClientState => {
  const holder = globalThis as { [STATE_KEY]?: DefaultClientState };
  holder[STATE_KEY] ??= { options: {} };

  return holder[STATE_KEY];
};

/**
 * Sets the options of the client behind `db` and every table export: end-user
 * token, default variant, adapter. Optional: without it, they come from
 * `intlayer.config.ts`.
 *
 * @example
 * ```ts
 * configureDB({
 *   auth: createEndUserAuth({ getToken: () => authClient.getToken() }),
 * });
 * ```
 *
 * @param options - Options of `createDB()`.
 */
export const configureDB = (options: CreateDBOptions): void => {
  (globalThis as { [STATE_KEY]?: DefaultClientState })[STATE_KEY] = { options };
};

/**
 * Client built on first use with the options of {@link configureDB}, so
 * importing `@intlayer/db` never throws nor reads the configuration.
 *
 * @param createDB - Implementation of the environment.
 */
export const createDefaultClient = (
  createDB: (options?: CreateDBOptions) => DBClient
): DBClient =>
  new Proxy({} as DBClient, {
    get: (_target, property) => {
      const state = getState();
      state.client ??= createDB(state.options);

      return state.client[property as keyof DBClient];
    },
  });
