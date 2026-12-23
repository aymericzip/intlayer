import { colorizePath, logger, v, x } from '@intlayer/config/logger';
import * as recast from 'recast';
import { babelTsParser } from '../../utils/babelParser';
import { exists, readFileFromRoot, writeFileToRoot } from '../utils/fileSystem';

/** Result of a source transform. `code` is unchanged for any non-`wrapped` status. */
type FileTransformResult = {
  code: string;
  status: 'wrapped' | 'already' | 'skipped-client' | 'skipped';
};

/** babel-ts parser handles TypeScript *and* JSX (the `typescript` parser does not). */
export const parseTsx = (code: string): any =>
  recast.parse(code, { parser: babelTsParser });

/** Strips a known script extension from a file name, e.g. `page.tsx` -> `page`. */
export const stripScriptExtension = (fileName: string): string =>
  fileName.replace(/\.(tsx|ts|jsx|js|mjs|cjs)$/, '');

/** Logs the outcome of a provider-wrap transform. */
const logTransformOutcome = (
  filePath: string,
  { status }: FileTransformResult,
  manualStep: string
): void => {
  const path = colorizePath(filePath);

  switch (status) {
    case 'wrapped':
      logger(`${v} Added Intlayer provider to ${path}`);
      break;
    case 'already':
      logger(`${v} ${path} already wraps the Intlayer provider`);
      break;
    case 'skipped-client':
      logger(
        `${x} ${path} is a client component — add the Intlayer provider manually.`,
        { level: 'warn' }
      );
      break;
    case 'skipped':
      logger(
        `${x} Could not safely add the Intlayer provider to ${path} — ${manualStep}`,
        { level: 'warn' }
      );
      break;
  }
};

/**
 * Transforms an existing file in place, writing it back only when changed.
 *
 * @param manualStep - What to do by hand when the transform is not safe.
 */
export const transformExistingFile = async (
  rootDir: string,
  filePath: string,
  transform: (code: string) => FileTransformResult,
  manualStep = 'please wire it manually.'
): Promise<void> => {
  const code = await readFileFromRoot(rootDir, filePath);
  const result = transform(code);
  if (result.status === 'wrapped') {
    await writeFileToRoot(rootDir, filePath, result.code);
  }
  logTransformOutcome(filePath, result, manualStep);
};

/** Creates a file from a template only when it does not already exist. */
export const createIfMissing = async (
  rootDir: string,
  filePath: string,
  content: string,
  description: string
): Promise<boolean> => {
  if (await exists(rootDir, filePath)) return false;
  await writeFileToRoot(rootDir, filePath, content);
  logger(`${v} Created ${description} ${colorizePath(filePath)}`);
  return true;
};
