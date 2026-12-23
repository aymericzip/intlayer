import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { IntlayerConfig } from '@intlayer/types/config';
import { cacheDisk, clearDiskCacheMemory } from './cacheDisk';

describe('cacheDisk', () => {
  let directory: string;

  const getConfiguration = (project: string) =>
    ({
      system: {
        cacheDir: join(directory, project, 'cache'),
        tempDir: join(directory, project, 'tmp'),
      },
      build: { cache: true },
    }) as unknown as IntlayerConfig;

  beforeEach(() => {
    directory = mkdtempSync(join(tmpdir(), 'intlayer-cache-disk-'));
  });

  afterEach(() => {
    clearDiskCacheMemory();
    rmSync(directory, { recursive: true, force: true });
  });

  it('keeps the entries of each project apart', async () => {
    await cacheDisk(getConfiguration('first'), ['bundle']).set('ok');

    const secondCache = cacheDisk(getConfiguration('second'), ['bundle']);

    expect(await secondCache.isValid()).toBe(false);
    expect(await secondCache.get()).toBeUndefined();
  });

  it('reads a persisted entry once the memory is cleared', async () => {
    const cache = cacheDisk(getConfiguration('first'), ['bundle']);
    await cache.set({ value: 'text'.repeat(1000) });
    clearDiskCacheMemory();

    expect(await cache.isValid()).toBe(true);
    expect(await cache.get<{ value: string }>()).toEqual({
      value: 'text'.repeat(1000),
    });
  });
});
