import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import type { CustomIntlayerConfig } from '@intlayer/types/config';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { explainConfig } from './explainConfig';

let baseDir: string;

const write = async (filePath: string, content: string) => {
  await mkdir(dirname(join(baseDir, filePath)), { recursive: true });
  await writeFile(join(baseDir, filePath), content);
};

/** Text printed by `intlayer config explain`, colors removed. */
const explain = async (file: string, configuration: CustomIntlayerConfig) => {
  const spies = (['log', 'info', 'error'] as const).map((method) =>
    vi.spyOn(console, method).mockImplementation(() => {})
  );

  // A configuration file: an `override` would be merged with the defaults
  await write(
    'intlayer.config.json',
    JSON.stringify({
      internationalization: { locales: ['en', 'fr'], defaultLocale: 'en' },
      log: { mode: 'default', prefix: '' },
      ...configuration,
    })
  );
  await explainConfig(file, { configOptions: { baseDir } });

  const output = spies
    .flatMap((spy) => spy.mock.calls.flat())
    .join('\n')
    // oxlint-disable-next-line no-control-regex -- strips ANSI colors
    .replace(/\u001b\[[\d;]*m/g, '');

  for (const spy of spies) spy.mockRestore();

  return output;
};

beforeEach(async () => {
  baseDir = await mkdtemp(join(tmpdir(), 'explain-config-'));
  await write('package.json', '{}');
  await write('tsconfig.json', '{}');
  process.exitCode = undefined;
});

afterEach(async () => {
  await rm(baseDir, { recursive: true, force: true });
  process.exitCode = undefined;
});

describe('explainConfig', () => {
  it('shows the rule of a component and where its content goes', async () => {
    await write(
      'src/components/Header.tsx',
      'export const Header = () => <h1>Hello</h1>;\n'
    );

    const output = await explain('src/components/Header.tsx', {
      content: [
        { code: 'src/**/*.tsx', content: './{{fileName}}.content.json' },
        { code: 'src/components/**/*.tsx', format: 'next-intl' },
      ],
    });

    expect(output).toContain('src/components/Header.tsx (component)');
    expect(output).toContain('✓ content[1]');
    expect(output).toContain('content[0]');
    expect(output).toContain('less precise');
    expect(output).toContain('messages/en.json (en)');
    expect(output).toContain('messages/fr.json (fr)');
  });

  it('shows how a message file is read', async () => {
    await write('messages/en.json', '{ "hero": { "title": "Hi" } }\n');

    const output = await explain('messages/en.json', {
      content: [{ format: 'next-intl', readOnly: true }],
    });

    expect(output).toContain('messages/en.json (content file)');
    expect(output).toContain('Syntax: icu');
    expect(output).toContain('Split into dictionaries: true');
    expect(output).toContain('Read-only');
  });

  it('fails on a missing file', async () => {
    const output = await explain('src/Missing.tsx', {});

    expect(output).toContain('not found');
    expect(process.exitCode).toBe(1);
  });
});
