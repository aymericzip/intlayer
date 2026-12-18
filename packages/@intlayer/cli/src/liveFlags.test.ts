import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { FlagAPI } from '@intlayer/api';
import type { IntlayerConfig } from '@intlayer/types/config';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { getFlags } = vi.hoisted(() => ({ getFlags: vi.fn() }));

vi.mock('@intlayer/api', () => ({
  getIntlayerAPIProxy: () => ({ flag: { getFlags } }),
}));

const { createLiveFlagSync } = await import('./liveFlags');

let baseDir: string;

const getConfiguration = () =>
  ({
    system: {
      baseDir,
      mainDir: join(baseDir, '.intlayer', 'main'),
      flagsDir: join(baseDir, '.intlayer', 'flag'),
    },
    build: { outputFormat: ['esm'] },
    log: { mode: 'disabled' },
    flags: {
      beta: { type: 'boolean' },
      layout: { type: 'string', values: ['grid', 'list'] },
    },
  }) as unknown as IntlayerConfig;

const valuesFilePath = () => join(baseDir, '.intlayer', 'flag', 'flags.json');

beforeEach(async () => {
  baseDir = await mkdtemp(join(tmpdir(), 'intlayer-live-flags-'));
});

afterEach(async () => {
  await rm(baseDir, { recursive: true, force: true });
});

describe('createLiveFlagSync', () => {
  it('serves the CMS values first, without writing them', async () => {
    getFlags.mockResolvedValue({
      data: [{ key: 'layout', value: 'list' }],
    });
    const onValuesChange = vi.fn();
    const liveFlagSync = createLiveFlagSync(getConfiguration(), onValuesChange);

    await liveFlagSync.start({ pullFromBackend: true });
    liveFlagSync.stop();

    expect(liveFlagSync.getValues()).toEqual({ beta: false, layout: 'list' });
    expect(onValuesChange).toHaveBeenCalledExactlyOnceWith({
      beta: false,
      layout: 'list',
    });
    await expect(readFile(valuesFilePath(), 'utf8')).rejects.toThrow();
  });

  it('serves the file values when the CMS cannot be reached', async () => {
    getFlags.mockRejectedValue(new Error('offline'));
    await mkdir(join(baseDir, '.intlayer', 'flag'), { recursive: true });
    await writeFile(valuesFilePath(), JSON.stringify({ beta: true }));
    const liveFlagSync = createLiveFlagSync(getConfiguration(), vi.fn());

    await liveFlagSync.start({ pullFromBackend: true });
    liveFlagSync.stop();

    expect(liveFlagSync.getValues()).toEqual({ beta: true, layout: 'grid' });
  });

  it('applies a CMS change over the file values', async () => {
    await mkdir(join(baseDir, '.intlayer', 'flag'), { recursive: true });
    await writeFile(valuesFilePath(), JSON.stringify({ beta: false }));
    const onValuesChange = vi.fn();
    const liveFlagSync = createLiveFlagSync(getConfiguration(), onValuesChange);
    await liveFlagSync.start({ pullFromBackend: false });

    await liveFlagSync.applyFlagChange({ key: 'beta', value: true } as FlagAPI);
    liveFlagSync.stop();

    expect(onValuesChange).toHaveBeenLastCalledWith({
      beta: true,
      layout: 'grid',
    });
    expect(JSON.parse(await readFile(valuesFilePath(), 'utf8'))).toEqual({
      beta: false,
    });
  });

  it('ignores the flags that are not declared and the invalid values', async () => {
    const liveFlagSync = createLiveFlagSync(getConfiguration(), vi.fn());
    await liveFlagSync.start({ pullFromBackend: false });

    await liveFlagSync.applyFlagChange({
      key: 'removed',
      value: true,
    } as FlagAPI);
    await liveFlagSync.applyFlagChange({
      key: 'layout',
      value: 'table',
    } as FlagAPI);
    liveFlagSync.stop();

    expect(liveFlagSync.getValues()).toEqual({ beta: false, layout: 'grid' });
  });
});
