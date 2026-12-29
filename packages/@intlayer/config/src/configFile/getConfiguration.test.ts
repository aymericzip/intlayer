import { afterAll, describe, expect, it } from 'bun:test';
import {
  mkdirSync,
  mkdtempSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { buildConfigurationFields } from './buildConfigurationFields';
import { getConfiguration } from './getConfiguration';

// Real path: `process.cwd()` resolves the macOS `/tmp` link
const projectDir = realpathSync(
  mkdtempSync(join(tmpdir(), 'intlayer-get-configuration-'))
);
writeFileSync(join(projectDir, 'package.json'), '{}');

afterAll(() => rmSync(projectDir, { recursive: true, force: true }));

describe('getConfiguration override', () => {
  it('moves every generated folder with an overridden `system.dir`', () => {
    const { system } = getConfiguration({
      baseDir: projectDir,
      override: { system: { dir: 'build/intlayer', outputFormat: ['esm'] } },
    });

    expect(system.dir).toBe(resolve(projectDir, 'build/intlayer'));
    expect(system.mainDir).toBe(resolve(projectDir, 'build/intlayer/main'));
    expect(system.outputFormat).toEqual(['esm']);
  });

  it('processes an overridden `routing.storage` as the one of the file', () => {
    const { routing } = getConfiguration({
      baseDir: projectDir,
      override: {
        routing: {
          storage: [
            { type: 'cookie', name: 'NEXT_LOCALE' },
            { type: 'header', name: 'x-intlayer-locale' },
          ],
        },
      },
    });

    expect(routing.storage).toEqual({
      cookies: [
        expect.objectContaining({
          name: 'NEXT_LOCALE',
          attributes: expect.objectContaining({ path: '/' }),
        }),
      ],
      headers: [{ name: 'x-intlayer-locale' }],
    });
  });
});

describe('system.baseDir of the configuration file', () => {
  it('is read from the directory of the file', () => {
    const fileProjectDir = join(projectDir, 'with-base-dir');
    mkdirSync(join(fileProjectDir, 'app'), { recursive: true });
    writeFileSync(join(fileProjectDir, 'package.json'), '{}');
    writeFileSync(
      join(fileProjectDir, 'intlayer.config.json'),
      JSON.stringify({ system: { baseDir: './app' } })
    );

    const workingDirectory = process.cwd();
    process.chdir(fileProjectDir);

    try {
      // A distinct option keeps this call out of the configuration cache
      const { system } = getConfiguration({ envFile: 'base-dir-test.env' });

      expect(system.baseDir).toBe(resolve(fileProjectDir, 'app'));
      expect(system.dir).toBe(resolve(fileProjectDir, 'app/.intlayer'));
    } finally {
      process.chdir(workingDirectory);
    }
  });

  it('gives way to the `baseDir` option', () => {
    const { system } = buildConfigurationFields(
      { system: { baseDir: '/elsewhere' } },
      '/project'
    );

    expect(system.baseDir).toBe(resolve('/project'));
  });
});
