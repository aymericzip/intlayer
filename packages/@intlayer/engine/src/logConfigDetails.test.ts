import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { logConfigDetails } from './logConfigDetails';

describe('logConfigDetails', () => {
  let baseDir: string;

  beforeEach(async () => {
    baseDir = await mkdtemp(join(tmpdir(), 'intlayer-log-config-'));
    await writeFile(join(baseDir, 'package.json'), '{}');
  });

  afterEach(async () => {
    await rm(baseDir, { recursive: true, force: true });
  });

  it('does not reject when the cache directory cannot be written', async () => {
    // A file in place of the output directory makes every lock write fail
    await writeFile(join(baseDir, '.intlayer'), '');

    const rejections: unknown[] = [];
    const onRejection = (reason: unknown) => rejections.push(reason);
    process.on('unhandledRejection', onRejection);

    try {
      logConfigDetails({ baseDir, override: { log: { mode: 'disabled' } } });
      await new Promise((resolve) => setTimeout(resolve, 100));
    } finally {
      process.off('unhandledRejection', onRejection);
    }

    expect(rejections).toEqual([]);
  });
});
