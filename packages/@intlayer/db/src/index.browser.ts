/**
 * `@intlayer/db`, browser and native implementation, selected by the
 * `browser` and `react-native` export conditions (Metro asserts no `browser`
 * condition on iOS and Android). Same exports and types as `./index.ts`:
 * reads of `publicRead` tables, writes under an `owner` rule with an end-user
 * token (`createDB({ auth: createEndUserAuth(…) })`), calls of the server
 * functions through `functions.<name>()`. Other writes and function
 * definitions raise `SERVER_ONLY`.
 */
import { createDB } from './client/createDB.browser';
import type {
  ArgumentsValidation,
  DatabaseFunction,
  FunctionDefinition,
} from './client/functions';
import type { DBClient, ReadonlyDBClient } from './client/types';
import { DatabaseError } from './core/DatabaseError';

/**
 * Browser build of `query` or `mutation`. A server function has no place in a
 * client bundle, where its handler would ship as readable code: defining one
 * raises `SERVER_ONLY` as soon as the client imports its file.
 */
const throwServerOnly = (kind: 'query' | 'mutation'): never => {
  throw new DatabaseError(
    'SERVER_ONLY',
    { operation: kind },
    `${kind}() runs on the server only, and client code imports a file that defines one. Call it with functions.<name>() of @intlayer/db instead.`
  );
};

/**
 * Browser build of `query`: defining one raises `SERVER_ONLY`. Declared
 * without side effects: a definition the bundle never uses is dropped with
 * its handler, and never throws.
 */
/* @__NO_SIDE_EFFECTS__ */
export const query = <Validation extends ArgumentsValidation, Result>(
  _definition: FunctionDefinition<Validation, ReadonlyDBClient, Result>
): DatabaseFunction<Validation, Result> => throwServerOnly('query');

/**
 * Browser build of `mutation`: defining one raises `SERVER_ONLY`. Declared
 * without side effects, like `query`.
 */
/* @__NO_SIDE_EFFECTS__ */
export const mutation = <Validation extends ArgumentsValidation, Result>(
  _definition: FunctionDefinition<Validation, DBClient, Result>
): DatabaseFunction<Validation, Result> => throwServerOnly('mutation');

export { createIntlayerAdapter } from './adapters/createIntlayerAdapter';
export { createEndUserAuth } from './client/createEndUserAuth';
export { configureDBFunctions, functions } from './client/remoteFunctions';
export { createDB };
export { DatabaseError, isDatabaseError } from './core/DatabaseError';
