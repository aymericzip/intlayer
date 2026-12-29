import type { FunctionCallOptions } from './functions';

/** Transport of the calls made from a browser or a native app (spec §9.2). */
export type DBFunctionsOptions = {
  /**
   * Endpoint of `createDBHandler`, on a server of yours. Default: `intlayer
   * live`, found with `liveContent`.
   */
  url?: string;
  /** Headers of each call, read again every time (a token that renews). */
  headers?: () => Record<string, string> | Promise<Record<string, string>>;
  /** `fetch` implementation. Default: the global one. */
  fetch?: typeof fetch;
};

/** Body posted by a call: what `createDBHandler` reads. */
export type FunctionRequestBody = {
  /** Qualified name: `comment.addComment`. */
  name: string;
  arguments: unknown;
  locale?: string;
};

/**
 * Runs one function by qualified name (`comment.addComment`): in the process
 * on the server, over HTTP elsewhere.
 */
export type FunctionCaller = (
  name: string,
  callArguments: unknown,
  options: FunctionCallOptions
) => Promise<unknown>;
