import { resolve, sep } from 'node:path';

/** Whether a path is a directory or lies inside it. */
const isPathWithin = (resolvedPath: string, directory: string): boolean => {
  const normalizedBase = resolve(directory);
  const normalizedPath = resolve(resolvedPath);
  // A root (`/`, `C:\`) already ends with a separator
  const basePrefix = normalizedBase.endsWith(sep)
    ? normalizedBase
    : normalizedBase + sep;

  return (
    normalizedPath === normalizedBase || normalizedPath.startsWith(basePrefix)
  );
};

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
  if (!isPathWithin(resolvedPath, baseDir)) {
    throw new Error(
      `Path traversal detected: "${resolvedPath}" escapes the base directory "${baseDir}"`
    );
  }
};

/** What tells the directories Intlayer may write content to. */
export type ProjectDirectories = {
  system: { baseDir: string };
  content?: { codeDirectories?: string[] };
};

/**
 * Throws if a content file escapes the project and the code its rules name
 * outside of it, such as a design system whose content sits next to its
 * components.
 *
 * @example
 * // content: [{ code: '../../packages/design-system/src/**' }]
 * assertPathInProject('/repo/packages/design-system/src/button.content.ts', configuration);
 */
export const assertPathInProject = (
  resolvedPath: string,
  { system, content }: ProjectDirectories
): void => {
  const directories = [system.baseDir, ...(content?.codeDirectories ?? [])];

  if (!directories.some((directory) => isPathWithin(resolvedPath, directory))) {
    throw new Error(
      `Path traversal detected: "${resolvedPath}" escapes the project "${system.baseDir}" and the code its content rules name`
    );
  }
};
