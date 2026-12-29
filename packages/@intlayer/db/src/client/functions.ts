import type { Locale } from '@intlayer/types/allLocales';
import type { DatabaseTableName } from '@intlayer/types/module_augmentation';
import { DatabaseError } from '../core/DatabaseError';
import type { PlainObject } from '../core/paths';
import type { DBClient, ReadonlyDBClient } from './types';

/** A zod schema, read structurally so any zod 4 copy works. */
type ArgumentSchema = {
  safeParse: (value: unknown) => {
    success: boolean;
    data?: unknown;
    error?: { issues?: unknown[] };
  };
  _zod: { input: unknown; output: unknown };
};

/** Schemas of the arguments of a function, by argument name. */
export type ArgumentsValidation = Record<string, ArgumentSchema>;

/** Arguments whose input type accepts `undefined` (optional, default). */
type OptionalArgumentNames<Validation extends ArgumentsValidation> = {
  [
    Name in keyof Validation
  ]: undefined extends Validation[Name]['_zod']['input'] ? Name : never;
}[keyof Validation];

/** Arguments a caller passes. */
export type FunctionArguments<Validation extends ArgumentsValidation> = {
  [
    Name in Exclude<keyof Validation, OptionalArgumentNames<Validation>>
  ]: Validation[Name]['_zod']['input'];
} & {
  [
    Name in OptionalArgumentNames<Validation>
  ]?: Validation[Name]['_zod']['input'];
};

/** Arguments the handler receives, parsed (defaults applied). */
export type ParsedArguments<Validation extends ArgumentsValidation> = {
  [Name in keyof Validation]: Validation[Name]['_zod']['output'];
};

/** What a function does: read, or read and write. */
export type FunctionKind = 'query' | 'mutation';

/** Options of a call. */
export type FunctionCallOptions = {
  /** Locale of the request, forwarded to the handler. */
  locale?: Locale;
  /** Incoming request, so the handler checks the application's session. */
  request?: Request;
  /** Client to use instead of the default `createDB()` (server only). */
  db?: DBClient;
  /** Aborts the request (browser and native apps). */
  signal?: AbortSignal;
};

/** Context of a handler. */
export type FunctionContext<Client> = {
  db: Client;
  locale?: Locale;
  request?: Request;
};

/** Name of a table (completed by editors), or any other name. */
export type FunctionKey = DatabaseTableName | (string & {});

/** Definition shared by `query` and `mutation`. */
export type FunctionDefinition<
  Validation extends ArgumentsValidation,
  Client,
  Result,
> = {
  /**
   * Export of `@intlayer/db` the function is called on: a table, or any other
   * name. `key: 'blog'` on `getComments` gives `blog.getComments()`. A string
   * literal: `intlayer build` reads it in the source.
   */
  key: FunctionKey;
  /** Zod schemas of the arguments, parsed before the handler. */
  validation: Validation;
  handler: (
    context: FunctionContext<Client>,
    parsedArguments: ParsedArguments<Validation>
  ) => Promise<Result>;
};

/** `query` or `mutation`. */
export type FunctionFactory<Client, Kind extends FunctionKind> = <
  Validation extends ArgumentsValidation,
  Result,
>(
  definition: FunctionDefinition<Validation, Client, Result>
) => DatabaseFunction<Validation, Result, Kind>;

/**
 * A function built by `query` or `mutation`, callable like any async function
 * on the server. Applications call it with `<key>.<name>()`, from the export
 * `<key>` of `@intlayer/db` (spec §9.2).
 */
export type DatabaseFunction<
  Validation extends ArgumentsValidation,
  Result,
  Kind extends FunctionKind = FunctionKind,
> = ((
  callArguments: FunctionArguments<Validation>,
  options?: FunctionCallOptions
) => Promise<Result>) & {
  readonly kind: Kind;
};

/**
 * Parses each argument with its schema.
 *
 * @throws DatabaseError `INVALID_ARGUMENTS` with the zod issues by argument.
 */
const parseArguments = <Validation extends ArgumentsValidation>(
  validation: Validation,
  callArguments: PlainObject
): ParsedArguments<Validation> => {
  const parsedArguments: PlainObject = {};
  const issues: Record<string, unknown[]> = {};

  for (const [name, schema] of Object.entries(validation)) {
    const result = schema.safeParse(callArguments[name]);

    if (result.success) parsedArguments[name] = result.data;
    else issues[name] = result.error?.issues ?? [];
  }

  if (Object.keys(issues).length > 0) {
    throw new DatabaseError(
      'INVALID_ARGUMENTS',
      { issues },
      `Invalid arguments: ${Object.keys(issues).join(', ')}.`
    );
  }

  return parsedArguments as ParsedArguments<Validation>;
};

/** Builds `query` or `mutation` on top of a client factory. */
export const createFunctionFactory =
  <Client, Kind extends FunctionKind = FunctionKind>(
    kind: Kind,
    getDefaultClient: () => Client
  ): FunctionFactory<Client, Kind> =>
  (definition) => {
    const call = async (
      callArguments: PlainObject = {},
      options: FunctionCallOptions = {}
    ) => {
      const parsedArguments = parseArguments(
        definition.validation,
        callArguments
      );

      return definition.handler(
        {
          db: (options.db as Client | undefined) ?? getDefaultClient(),
          ...(options.locale ? { locale: options.locale } : {}),
          ...(options.request ? { request: options.request } : {}),
        },
        parsedArguments
      );
    };

    return Object.assign(call, { kind });
  };

/** Whether a value is a function built by `query` or `mutation`. */
export const isDatabaseFunction = (
  value: unknown
): value is ((
  callArguments: unknown,
  options?: FunctionCallOptions
) => Promise<unknown>) & { readonly kind: FunctionKind } =>
  typeof value === 'function' &&
  ((value as { kind?: unknown }).kind === 'query' ||
    (value as { kind?: unknown }).kind === 'mutation');

/** Read-only client type given to queries, at the type level only. */
export type QueryClient = ReadonlyDBClient;
