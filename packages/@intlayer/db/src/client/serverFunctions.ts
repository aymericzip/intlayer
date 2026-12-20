import { DatabaseError } from '../core/DatabaseError';
import { isDatabaseFunction } from './functions';
import {
  createFunctionsProxy,
  type DBFunctionsOptions,
  type DatabaseFunctions,
} from './functionsProxy';

/**
 * Exports of the `database.functions` module, through
 * `@intlayer/entry/db-functions` (aliased by the bundler to the generated
 * entry). Imported on first call: the module imports `@intlayer/db` itself,
 * so a static import would form a cycle.
 */
export const loadFunctionsModule = async (): Promise<
  Record<string, unknown>
> => {
  const { getDatabaseFunctions } = await import('@intlayer/entry/db-functions');

  return getDatabaseFunctions();
};

/**
 * Server build of {@link configureDBFunctions}: the functions run in the
 * process, there is no transport to set.
 *
 * @param _options - Transport of browser and native apps, unused here.
 */
export const configureDBFunctions = (_options: DBFunctionsOptions): void =>
  undefined;

/**
 * Functions of `database.functions`, server build: each call runs the
 * handler in the process.
 *
 * @throws DatabaseError `FUNCTION_NOT_FOUND` when the module exports no
 * `query` or `mutation` of that name.
 */
export const functions: DatabaseFunctions = createFunctionsProxy(
  async (name, callArguments, options) => {
    const databaseFunction = (await loadFunctionsModule())[name];

    if (!isDatabaseFunction(databaseFunction)) {
      throw new DatabaseError(
        'FUNCTION_NOT_FOUND',
        { functionName: name },
        `No function is named "${name}": export it from the module of \`database.functions\`, then run \`intlayer build\`.`
      );
    }

    return databaseFunction(callArguments ?? {}, options);
  }
);
