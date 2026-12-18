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

const { createLiveFlagSync, toLiveFlagDefinition } =
  await import('./liveFlags');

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

  it('relays the CMS rules, and serves the content flags of the CMS', async () => {
    getFlags.mockResolvedValue({
      data: [
        {
          key: 'layout',
          value: 'grid',
          rules: [
            {
              id: 'rule-1',
              kind: 'experiment',
              experimentKey: 'layout-test',
              arms: [
                { value: 'grid', weight: 1 },
                { value: 'list', weight: 1 },
              ],
              allocation: 50,
            },
          ],
        },
        {
          key: 'content.cta',
          kind: 'content',
          value: 'default',
          content: { dictionaries: ['cta'], tables: [] },
        },
        { key: 'undeclared', value: true, rules: [] },
      ],
    });
    const onDefinitionsChange = vi.fn();
    const liveFlagSync = createLiveFlagSync(
      getConfiguration(),
      vi.fn(),
      onDefinitionsChange
    );

    await liveFlagSync.start({ pullFromBackend: true });
    liveFlagSync.stop();

    expect(liveFlagSync.getValues()).toEqual({
      beta: false,
      layout: 'grid',
      'content.cta': 'default',
    });
    expect(onDefinitionsChange).toHaveBeenLastCalledWith({
      layout: {
        rules: [
          {
            kind: 'experiment',
            experiment: 'layout-test',
            arms: [
              { value: 'grid', weight: 1 },
              { value: 'list', weight: 1 },
            ],
            allocation: 50,
          },
        ],
      },
      'content.cta': { content: { dictionaries: ['cta'] } },
    });

    await liveFlagSync.applyFlagDeletion({
      key: 'content.cta',
      kind: 'content',
      value: 'default',
    } as FlagAPI);

    expect(liveFlagSync.getValues()).not.toHaveProperty('content.cta');
    expect(onDefinitionsChange).toHaveBeenLastCalledWith({
      layout: expect.any(Object),
    });
  });
});

describe('toLiveFlagDefinition', () => {
  it('converts targets and rollouts, and skips an experiment without arms', () => {
    expect(
      toLiveFlagDefinition({
        rules: [
          { id: 'a', kind: 'target', when: { locales: ['fr'] }, value: true },
          { id: 'b', kind: 'rollout', percentage: 10, value: true },
          { id: 'c', kind: 'experiment', experimentKey: 'legacy' },
        ],
      })
    ).toEqual({
      rules: [
        { kind: 'target', when: { locales: ['fr'] }, value: true },
        { kind: 'rollout', percentage: 10, value: true },
      ],
    });
    expect(toLiveFlagDefinition({ rules: [] })).toBeUndefined();
  });
});
