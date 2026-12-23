import { existsSync, readFileSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import packageJson from '@intlayer/config/package.json' with { type: 'json' };
import type { IntlayerConfig } from '@intlayer/types/config';

/** File of the cache directory naming the version that built the output. */
const OUTPUT_VERSION_FILE_NAME = 'intlayer-version.txt';

/**
 * Reads the Intlayer version that built the output directory, `undefined` when
 * it was never built.
 *
 * Plain text on purpose: `cacheDisk` entries are written with `v8.serialize`,
 * whose format differs between Node and Bun. A server running on Bun would not
 * read the version left by a build running on Node, and would clean the
 * dictionaries it is already serving.
 */
export const readOutputVersion = async ({
  system,
}: Pick<IntlayerConfig, 'system'>): Promise<string | undefined> => {
  try {
    const version = await readFile(
      join(system.cacheDir, OUTPUT_VERSION_FILE_NAME),
      'utf8'
    );

    return version.trim() || undefined;
  } catch {
    return undefined;
  }
};

/** Whether the entry point the servers read is on disk, whatever built it. */
export const hasDictionariesEntry = ({
  system,
}: Pick<IntlayerConfig, 'system'>): boolean =>
  existsSync(join(system.mainDir, 'dictionaries.cjs'));

/**
 * Whether the dictionaries on disk can be served as they are: the entry point
 * exists, and the installed version built it. An output of another version is
 * cleaned by `prepareIntlayer` before being built again.
 *
 * Synchronous, so a server integration knows it before its first request.
 */
export const isOutputServable = ({
  system,
}: Pick<IntlayerConfig, 'system'>): boolean => {
  if (!hasDictionariesEntry({ system })) return false;

  try {
    const version = readFileSync(
      join(system.cacheDir, OUTPUT_VERSION_FILE_NAME),
      'utf8'
    );

    return version.trim() === packageJson.version;
  } catch {
    return false;
  }
};

/** Records the Intlayer version building the output directory. */
export const writeOutputVersion = async (
  { system }: Pick<IntlayerConfig, 'system'>,
  version: string
): Promise<void> => {
  await mkdir(system.cacheDir, { recursive: true });
  await writeFile(join(system.cacheDir, OUTPUT_VERSION_FILE_NAME), version);
};
