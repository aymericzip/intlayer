import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { IntlayerConfig } from '@intlayer/types/config';
import {
  overrideBuiltEditorConfiguration,
  watchBuiltEditorConfiguration,
  writeConfiguration,
} from './index';

describe('overrideBuiltEditorConfiguration', () => {
  let configDir: string;

  const createConfiguration = (enabled: boolean): IntlayerConfig =>
    ({
      editor: {
        enabled,
        url: 'http://localhost:8000',
      },
      auth: { clientSecret: 'secret' },
      system: { configDir },
    }) as unknown as IntlayerConfig;

  const readBuiltConfiguration = (format: 'mjs' | 'cjs') =>
    readFile(join(configDir, `configuration.${format}`), 'utf8');

  beforeEach(async () => {
    configDir = await mkdtemp(join(tmpdir(), 'intlayer-config-'));
  });

  afterEach(async () => {
    await rm(configDir, { recursive: true, force: true });
  });

  it('writes the overrides in both built configuration formats', async () => {
    const configuration = createConfiguration(false);

    const overriddenKeys = await overrideBuiltEditorConfiguration(
      configuration,
      { enabled: true, url: 'http://localhost:8001' }
    );

    expect(overriddenKeys).toEqual(['enabled', 'url']);

    for (const format of ['mjs', 'cjs'] as const) {
      const content = await readBuiltConfiguration(format);

      expect(content).toContain('"enabled": true');
      expect(content).toContain('"url": "http://localhost:8001"');
      expect(content).not.toContain('secret');
    }

    // The passed configuration is left untouched
    expect(configuration.editor.enabled).toBe(false);
  });

  it('writes nothing when the overrides match the configuration', async () => {
    const overriddenKeys = await overrideBuiltEditorConfiguration(
      createConfiguration(true),
      { enabled: true, url: undefined }
    );

    expect(overriddenKeys).toEqual([]);
    await expect(readBuiltConfiguration('mjs')).rejects.toThrow();
  });
});

describe('watchBuiltEditorConfiguration', () => {
  let configDir: string;

  const createConfiguration = (): IntlayerConfig =>
    ({
      editor: { enabled: false, url: 'http://localhost:8000' },
      system: { configDir },
    }) as unknown as IntlayerConfig;

  const waitFor = async (condition: () => Promise<boolean>) => {
    for (let attempt = 0; attempt < 50; attempt++) {
      if (await condition()) return;
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
    throw new Error('Condition not met');
  };

  beforeEach(async () => {
    configDir = await mkdtemp(join(tmpdir(), 'intlayer-config-watch-'));
  });

  afterEach(async () => {
    await rm(configDir, { recursive: true, force: true });
  });

  it('writes the overrides again once an application rebuild drops them', async () => {
    const configuration = createConfiguration();
    const editorOverride = { enabled: true };
    const onRestore = vi.fn();

    await overrideBuiltEditorConfiguration(configuration, editorOverride);

    const stopWatching = watchBuiltEditorConfiguration(configDir, {
      loadConfiguration: () => configuration,
      editorOverride,
      onRestore,
    });

    try {
      // The first rebuild lands while the watcher starts, the second one once
      // it runs
      for (const rebuildCount of [1, 2]) {
        // An application rebuild restores the configured value
        await writeConfiguration(configuration);

        // `onRestore` fires once both formats are written: waiting on a single
        // file races the other write
        await waitFor(async () => onRestore.mock.calls.length >= rebuildCount);

        for (const format of ['mjs', 'cjs'] as const) {
          const content = await readFile(
            join(configDir, `configuration.${format}`),
            'utf8'
          );

          expect(content).toContain('"enabled": true');
        }
      }
    } finally {
      stopWatching();
    }
  });
});
