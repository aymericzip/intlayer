import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { IntlayerConfig } from '@intlayer/types/config';
import { readOutputVersion, writeOutputVersion } from './outputVersion';

describe('outputVersion', () => {
  let rootDir: string;
  let configuration: Pick<IntlayerConfig, 'system'>;

  beforeEach(() => {
    rootDir = mkdtempSync(join(tmpdir(), 'intlayer-output-version-'));
    configuration = {
      system: { cacheDir: join(rootDir, 'cache') },
    } as Pick<IntlayerConfig, 'system'>;
  });

  afterEach(() => {
    rmSync(rootDir, { recursive: true, force: true });
  });

  it('returns undefined when nothing was built', async () => {
    expect(await readOutputVersion(configuration)).toBeUndefined();
  });

  it('reads the version back', async () => {
    await writeOutputVersion(configuration, '1.2.3');

    expect(await readOutputVersion(configuration)).toBe('1.2.3');
  });

  it('stores plain text, which Node and Bun both read', async () => {
    await writeOutputVersion(configuration, '1.2.3');

    const { cacheDir } = configuration.system;
    const [fileName] = readdirSync(cacheDir);

    expect(readFileSync(join(cacheDir, fileName!), 'utf8')).toBe('1.2.3');
  });
});
