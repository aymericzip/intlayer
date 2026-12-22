import { compareVersions, getProjectRequire } from '@intlayer/config/utils';
import type { NextConfig } from 'next';

/** `experimental` flags that turn on `next/root-params` in Next.js 15. */
type RootParamsFlags = {
  rootParams?: boolean;
  cacheComponents?: boolean;
};

/**
 * Version of the Next.js the project installs, or `undefined` when it cannot
 * be resolved. Read from the project, not from this package's dependencies.
 */
export const getProjectNextVersion = (): string | undefined => {
  try {
    const { version } = getProjectRequire()('next/package.json') as {
      version: string;
    };
    return version;
  } catch {
    return undefined;
  }
};

/**
 * Whether the build can import `next/root-params`: always on Next.js 16,
 * behind `experimental.rootParams` (or `cacheComponents`) on 15, never on
 * 14, which has no such module.
 *
 * @param nextConfig - The app's Next.js config.
 * @param nextVersion - The installed Next.js version, from
 *   `getProjectNextVersion`.
 */
export const getIsRootParamsSupported = (
  nextConfig: NextConfig,
  nextVersion: string | undefined
): boolean => {
  if (!nextVersion) return false;
  if (compareVersions(nextVersion, '≥', '16.0.0')) return true;
  if (!compareVersions(nextVersion, '≥', '15.0.0')) return false;

  const flags = (nextConfig.experimental ?? {}) as RootParamsFlags;

  // Same default as Next.js 15's own `isRootParamsEnabled`
  return flags.rootParams ?? flags.cacheComponents ?? false;
};
