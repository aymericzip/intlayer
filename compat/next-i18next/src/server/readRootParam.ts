/**
 * Value of a root param (a dynamic segment of the root layout), or
 * `undefined` when the build cannot read root params.
 *
 * This default reads none, so the adapter never imports `next/root-params`:
 * Next.js 14 has no such module and Next.js 15 rejects it without
 * `experimental.rootParams`. `withNextI18n` aliases this module to
 * `readNextRootParam` when the installed Next.js supports root params.
 */
export const readRootParam = async (_paramName: string): Promise<unknown> =>
  undefined;
