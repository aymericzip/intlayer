import { DatabaseError } from '../core/DatabaseError';
import { isDatabaseFunction } from './functions';
import type { DBFunctionsOptions, FunctionCaller } from './functionsProxy';

/** Functions by key, then by name: `{ comment: { addComment } }`. */
type FunctionsByKey<Value> = Record<string, Record<string, Value>>;

/**
 * Reads a function by qualified name.
 *
 * @param functions - Functions, or their loaders, by key then by name.
 * @param qualifiedName - `<key>.<name>`, possibly sent by a visitor: only own
 * properties are read.
 */
export const getOwnFunction = <Value>(
  functions: FunctionsByKey<Value>,
  qualifiedName: string
): Value | undefined => {
  const [key, name, ...rest] = qualifiedName.split('.');

  if (!key || !name || rest.length > 0) return undefined;
  if (!Object.hasOwn(functions, key)) return undefined;

  const functionsOfKey = functions[key]!;

  return Object.hasOwn(functionsOfKey, name) ? functionsOfKey[name] : undefined;
};

/**
 * Loads a function of the `.db` files, `undefined` when none has this name.
 * Through `@intlayer/entry/db-functions`, which the bundler aliases to the
 * generated entry. Only the file of the function is evaluated, on call: these
 * files import `@intlayer/db` themselves, so a static import would form a
 * cycle.
 *
 * @param qualifiedName - `<key>.<name>`: `comment.addComment`.
 */
export const loadDatabaseFunction = async (
  qualifiedName: string
): Promise<unknown> => {
  const { getDatabaseFunctions } = await import('@intlayer/entry/db-functions');

  return getOwnFunction(getDatabaseFunctions(), qualifiedName)?.();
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
 * Runs the handler of a function in the process.
 *
 * @throws DatabaseError `FUNCTION_NOT_FOUND` when no `.db` file defines it.
 */
export const callLocalFunction: FunctionCaller = async (
  qualifiedName,
  callArguments,
  options
) => {
  const databaseFunction = await loadDatabaseFunction(qualifiedName);

  if (!isDatabaseFunction(databaseFunction)) {
    const [key, name] = qualifiedName.split('.');

    throw new DatabaseError(
      'FUNCTION_NOT_FOUND',
      { functionName: qualifiedName },
      `${qualifiedName}() does not exist: write \`export const ${name} = query({ key: '${key}', … })\`, or \`mutation\`, in a \`.db\` file (\`.db.ts\`, \`.db.js\`…), then run \`intlayer build\`.`
    );
  }

  return databaseFunction(callArguments ?? {}, options);
};
