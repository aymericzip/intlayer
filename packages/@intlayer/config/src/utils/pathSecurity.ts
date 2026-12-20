import { resolve, sep } from 'node:path';

/**
 * Throws if `resolvedPath` escapes `baseDir`.
 * Use this before any file operation whose path is derived from user-controlled
 * input (e.g. dictionary keys, filePath fields from dictionary data) to prevent
 * path-traversal attacks.
 */
export const assertPathWithin = (
  resolvedPath: string,
  baseDir: string
): void => {
  const normalizedBase = resolve(baseDir);
  const normalizedPath = resolve(resolvedPath);
  // A root (`/`, `C:\`) already ends with a separator
  const basePrefix = normalizedBase.endsWith(sep)
    ? normalizedBase
    : normalizedBase + sep;

  if (
    normalizedPath !== normalizedBase &&
    !normalizedPath.startsWith(basePrefix)
  ) {
    throw new Error(
      `Path traversal detected: "${resolvedPath}" escapes the base directory "${baseDir}"`
    );
  }
};
