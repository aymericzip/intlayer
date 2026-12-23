import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { mkdtemp, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { IntlayerConfig } from '@intlayer/types/config';
import { cleanStaleTypes } from './cleanStaleTypes';

describe('cleanStaleTypes', () => {
  let typesDirectory: string;
  let configuration: IntlayerConfig;

  beforeEach(async () => {
    typesDirectory = await mkdtemp(join(tmpdir(), 'intlayer-types-'));
    configuration = {
      system: { typesDir: typesDirectory },
    } as IntlayerConfig;

    for (const fileName of ['home.ts', 'removed.ts', 'intlayer.d.ts']) {
      await writeFile(join(typesDirectory, fileName), '');
    }
  });

  afterEach(() => rm(typesDirectory, { recursive: true, force: true }));

  it('removes only the types the build did not write', async () => {
    await cleanStaleTypes([join(typesDirectory, 'home.ts')], configuration);

    expect((await readdir(typesDirectory)).sort()).toEqual([
      'home.ts',
      'intlayer.d.ts',
    ]);
  });

  it('accepts a directory that does not exist', async () => {
    await rm(typesDirectory, { recursive: true });

    await expect(cleanStaleTypes([], configuration)).resolves.toBeUndefined();
  });
});
