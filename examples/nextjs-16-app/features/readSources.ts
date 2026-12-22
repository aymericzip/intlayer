import { readFile } from 'node:fs/promises';
import { basename, join } from 'node:path';
import type { SourceFile } from '../components/ui/CodeViewer';

/**
 * Reads the files shown in the code tab of a card. Runs in a Server Component,
 * at build time: the pages are static, so nothing is read on a request.
 *
 * @param sourcePaths - Paths relative to the project root.
 */
export const readSources = (
  sourcePaths: readonly string[]
): Promise<SourceFile[]> =>
  Promise.all(
    sourcePaths.map(async (sourcePath) => ({
      name: basename(sourcePath),
      code: await readFile(
        join(/* turbopackIgnore: true */ process.cwd(), sourcePath),
        'utf8'
      ),
    }))
  );
