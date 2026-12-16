import type { DatabaseFunctionsModule } from '@intlayer/types/module_augmentation';
import type { FunctionCallOptions } from './functions';

/** Default endpoint of `createDBHandler`, relative to the page origin. */
export const DEFAULT_FUNCTIONS_URL = '/api/intlayer-db';

/** Transport of the calls made from a browser or a native app (spec §9.2). */
export type DBFunctionsOptions = {
  /**
   * Endpoint of `createDBHandler`. Default: `/api/intlayer-db` on the page
   * origin; required without one (React Native).
   */
  url?: string;
  /** Headers of each call, read again every time (a token that renews). */
  headers?: () => Record<string, string> | Promise<Record<string, string>>;
  /** `fetch` implementation. Default: the global one. */
  fetch?: typeof fetch;
};

/** Body posted by a call: what `createDBHandler` reads. */
export type FunctionRequestBody = {
  name: string;
  arguments: unknown;
  locale?: string;
};

/** A function as `functions` exposes it, whatever its arguments and result. */
type AnyCallableFunction = (
  callArguments?: object,
  options?: FunctionCallOptions
) => Promise<unknown>;

/** Names of the `query` / `mutation` among the exports of a module. */
type FunctionNames<FunctionsModule> = {
  [Name in keyof FunctionsModule & string]: FunctionsModule[Name] extends {
    readonly kind: 'query' | 'mutation';
  }
    ? Name
    : never;
}[keyof FunctionsModule & string];

/**
 * The functions of `database.functions`, by export name, with the arguments
 * and result of each. Any name when the types were not generated.
 */
export type DatabaseFunctions<FunctionsModule = DatabaseFunctionsModule> =
  string extends keyof FunctionsModule
    ? Record<string, AnyCallableFunction>
    : {
        [
          Name in FunctionNames<FunctionsModule>
        ]: FunctionsModule[Name] extends (
          callArguments: infer CallArguments,
          ...rest: never[]
        ) => Promise<infer Result>
          ? (
              callArguments: CallArguments,
              options?: FunctionCallOptions
            ) => Promise<Result>
          : never;
      };

/** Runs one function by name: locally on the server, over HTTP elsewhere. */
export type FunctionCaller = (
  name: string,
  callArguments: unknown,
  options: FunctionCallOptions
) => Promise<unknown>;

/**
 * Builds `functions`: one method per name, each handing its call to `call`.
 * Not a thenable, and no symbol lookups (inspection, iteration).
 */
export const createFunctionsProxy = (call: FunctionCaller): DatabaseFunctions =>
  new Proxy({} as DatabaseFunctions, {
    get: (_target, property) =>
      typeof property !== 'string' || property === 'then'
        ? undefined
        : (callArguments?: unknown, options: FunctionCallOptions = {}) =>
            call(property, callArguments, options),
  });
