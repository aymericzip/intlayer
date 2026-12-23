import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { MAX_COMPONENT_SOURCE_LENGTH } from '@intlayer/engine/utils';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary } from '@intlayer/types/dictionary';
import { getComponentContext } from './getComponentContext';

const createDictionary = (componentFilePath?: string): Dictionary => ({
  key: 'app-shell',
  content: { inbox: 'Inbox' },
  componentFilePath,
});

describe('getComponentContext', () => {
  let baseDir: string;
  let configuration: IntlayerConfig;

  beforeEach(async () => {
    baseDir = await mkdtemp(join(tmpdir(), 'intlayer-component-context-'));
    await mkdir(join(baseDir, 'src'));
    configuration = { system: { baseDir } } as unknown as IntlayerConfig;
  });

  afterEach(async () => {
    await rm(baseDir, { recursive: true, force: true });
  });

  it('reads the component source relative to the project root', async () => {
    const sourceCode = 'export const AppShell = () => <h1>Inbox</h1>;\n';
    await writeFile(join(baseDir, 'src/AppShell.tsx'), sourceCode);

    await expect(
      getComponentContext(createDictionary('src/AppShell.tsx'), configuration)
    ).resolves.toEqual({ filePath: 'src/AppShell.tsx', sourceCode });
  });

  it('returns undefined for dictionaries not extracted from a component', async () => {
    await expect(
      getComponentContext(createDictionary(), configuration)
    ).resolves.toBeUndefined();
  });

  it('returns undefined when the component file no longer exists', async () => {
    await expect(
      getComponentContext(createDictionary('src/Removed.tsx'), configuration)
    ).resolves.toBeUndefined();
  });

  it('redacts secrets before the source leaves the machine', async () => {
    await writeFile(
      join(baseDir, 'src/Checkout.tsx'),
      `const stripe = new Stripe("sk_live_${'a1B2'.repeat(6)}");\n`
    );

    const componentContext = await getComponentContext(
      createDictionary('src/Checkout.tsx'),
      { ...configuration, log: { mode: 'disabled' } } as IntlayerConfig
    );

    expect(componentContext?.sourceCode).toBe(
      'const stripe = new Stripe("[REDACTED]");\n'
    );
  });

  it('truncates large components', async () => {
    await writeFile(
      join(baseDir, 'src/Large.tsx'),
      'a'.repeat(MAX_COMPONENT_SOURCE_LENGTH + 500)
    );

    const componentContext = await getComponentContext(
      createDictionary('src/Large.tsx'),
      configuration
    );

    expect(componentContext?.sourceCode.startsWith('a'.repeat(100))).toBe(true);
    expect(componentContext?.sourceCode.endsWith('truncated */')).toBe(true);
    expect(componentContext?.sourceCode.length).toBeLessThan(
      MAX_COMPONENT_SOURCE_LENGTH + 50
    );
  });
});
