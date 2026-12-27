import type { readRootParam as ReadRootParam } from './readRootParam';

/**
 * `readRootParam` backed by `next/root-params` (Next.js 16, or 15 with
 * `experimental.rootParams`). `withNextI18n` aliases
 * `@intlayer/next-i18next/server/root-param` to this module there.
 */
export const readRootParam: typeof ReadRootParam = async (paramName) => {
  try {
    const rootParams = (await import('next/root-params')) as Record<
      string,
      (() => Promise<unknown>) | undefined
    >;
    return await rootParams[paramName]?.();
  } catch {
    // No root layout declares the param, or it is read outside a route.
    return undefined;
  }
};
