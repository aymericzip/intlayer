import { afterAll, describe, expect, it } from 'bun:test';
import {
  mkdirSync,
  mkdtempSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { getConfigurationAndFilePath } from './getConfiguration';
import { loadConfigurationFile } from './loadConfigurationFile';

const fixtureDirectory = realpathSync(
  mkdtempSync(join(tmpdir(), 'intlayer-config-preset-'))
);

/** Writes a fixture file (creating its directory) and returns its absolute path. */
const writeFixture = (relativePath: string, content: string): string => {
  const filePath = join(fixtureDirectory, relativePath);
  mkdirSync(dirname(filePath), { recursive: true });
  writeFileSync(filePath, content);
  return filePath;
};

/** Writes a TypeScript configuration exporting the given object. */
const writeTypeScriptConfig = (
  relativePath: string,
  configuration: Record<string, unknown>
): string =>
  writeFixture(
    relativePath,
    `export default ${JSON.stringify(configuration, null, 2)};\n`
  );

describe('loadConfigurationFile presets', () => {
  afterAll(() => {
    rmSync(fixtureDirectory, { recursive: true, force: true });
  });

  it('deep merges the preset under the configuration, replacing arrays', () => {
    writeFixture(
      'basic/shared/locales.ts',
      "export const sharedLocales = ['en', 'fr', 'es'];\n"
    );
    const presetPath = writeFixture(
      'basic/shared/intlayer.config.ts',
      [
        "import { sharedLocales } from './locales';",
        'export default {',
        "  internationalization: { locales: sharedLocales, defaultLocale: 'en' },",
        "  auth: { applicationURL: 'https://shared.example' },",
        '  editor: { enabled: true },',
        "  log: { mode: 'verbose' },",
        '};',
      ].join('\n')
    );
    const configPath = writeTypeScriptConfig('basic/app/intlayer.config.ts', {
      preset: '../shared/intlayer.config.ts',
      internationalization: { locales: ['en', 'de'] },
      auth: { applicationURL: 'https://app.example' },
    });

    const { configuration, presetFilePaths } =
      loadConfigurationFile(configPath);

    expect(configuration).toEqual({
      internationalization: { locales: ['en', 'de'], defaultLocale: 'en' },
      auth: { applicationURL: 'https://app.example' },
      editor: { enabled: true },
      log: { mode: 'verbose' },
    });
    expect(presetFilePaths).toEqual([presetPath]);
  });

  it('lets a former studio.backendURL override the auth.backendURL of a preset', () => {
    writeTypeScriptConfig('backend/preset.ts', {
      auth: { backendURL: 'https://preset.example' },
    });
    const configPath = writeTypeScriptConfig('backend/intlayer.config.ts', {
      preset: './preset.ts',
      studio: { backendURL: 'https://app.example' },
    });

    expect(loadConfigurationFile(configPath).configuration).toEqual({
      auth: { backendURL: 'https://app.example' },
      studio: { backendURL: 'https://app.example' },
    });
  });

  it('replaces the content rules of the preset', () => {
    writeFixture('rules/package.json', '{}');
    writeTypeScriptConfig('rules/preset.ts', {
      content: { format: 'i18next', priority: 2 },
    });
    const configPath = writeTypeScriptConfig('rules/intlayer.config.ts', {
      preset: './preset.ts',
      content: { format: 'next-intl' },
    });
    const inheritingConfigPath = writeTypeScriptConfig('rules/inheriting.ts', {
      preset: './preset.ts',
    });

    expect(loadConfigurationFile(configPath).configuration).toEqual({
      content: [{ format: 'next-intl' }],
    });
    expect(loadConfigurationFile(inheritingConfigPath).configuration).toEqual({
      content: [{ format: 'i18next', priority: 2 }],
    });
    expect(
      getConfigurationAndFilePath({
        baseDir: dirname(configPath),
        override: { content: { format: 'icu', content: '/{{key}}.json' } },
        cache: false,
      }).configuration.content.rules
    ).toEqual([{ format: 'icu', content: '/{{key}}.json' }]);
  });

  it('loads JSON presets and absolute paths', () => {
    const jsonPresetPath = writeFixture(
      'formats/base.json',
      JSON.stringify({ log: { mode: 'disabled' } })
    );
    const absolutePresetPath = writeTypeScriptConfig(
      'formats/other-app/intlayer.config.ts',
      { editor: { enabled: true } }
    );
    const configPath = writeTypeScriptConfig('formats/app/intlayer.config.ts', {
      preset: ['../base.json', absolutePresetPath],
    });

    const { configuration, presetFilePaths } =
      loadConfigurationFile(configPath);

    expect(configuration).toEqual({
      log: { mode: 'disabled' },
      editor: { enabled: true },
    });
    expect(presetFilePaths).toEqual([jsonPresetPath, absolutePresetPath]);
  });

  it('lets later and nested presets override earlier ones', () => {
    const rootPresetPath = writeTypeScriptConfig('nested/root.ts', {
      log: { mode: 'disabled', prefix: 'root' },
      editor: { enabled: false },
    });
    const middlePresetPath = writeTypeScriptConfig('nested/middle.ts', {
      preset: './root.ts',
      log: { prefix: 'middle' },
    });
    const lastPresetPath = writeTypeScriptConfig('nested/last.ts', {
      editor: { enabled: true },
    });
    const configPath = writeTypeScriptConfig('nested/intlayer.config.ts', {
      preset: ['./middle.ts', './last.ts'],
    });

    const { configuration, presetFilePaths } =
      loadConfigurationFile(configPath);

    expect(configuration).toEqual({
      log: { mode: 'disabled', prefix: 'middle' },
      editor: { enabled: true },
    });
    expect(presetFilePaths).toEqual([
      middlePresetPath,
      rootPresetPath,
      lastPresetPath,
    ]);
  });

  it('skips circular and unresolvable presets', () => {
    writeTypeScriptConfig('circular/a.ts', {
      preset: './intlayer.config.ts',
      log: { prefix: 'a' },
    });
    const configPath = writeTypeScriptConfig('circular/intlayer.config.ts', {
      preset: ['./a.ts', './missing.ts'],
      editor: { enabled: true },
    });

    const { configuration } = loadConfigurationFile(configPath);

    expect(configuration).toEqual({
      log: { prefix: 'a' },
      editor: { enabled: true },
    });
  });

  it('resolves package presets through the package exports', () => {
    writeFixture(
      'package/node_modules/@acme/shared/package.json',
      JSON.stringify({
        name: '@acme/shared',
        exports: { './intlayer-config': './presets/intlayer.preset.ts' },
      })
    );
    const presetPath = writeTypeScriptConfig(
      'package/node_modules/@acme/shared/presets/intlayer.preset.ts',
      { log: { mode: 'verbose' } }
    );
    writeTypeScriptConfig('package/app/shared/intlayer.config.ts', {
      editor: { enabled: true },
    });
    const configPath = writeTypeScriptConfig('package/app/intlayer.config.ts', {
      // A path without `./` that no package matches stays a path
      preset: ['@acme/shared/intlayer-config', 'shared/intlayer.config.ts'],
    });

    const { configuration, presetFilePaths } =
      loadConfigurationFile(configPath);

    expect(configuration).toEqual({
      log: { mode: 'verbose' },
      editor: { enabled: true },
    });
    expect(presetFilePaths).toEqual([
      presetPath,
      join(fixtureDirectory, 'package/app/shared/intlayer.config.ts'),
    ]);
  });

  it('exposes the preset files through getConfigurationAndFilePath', () => {
    const presetPath = writeTypeScriptConfig(
      'project/shared/intlayer.config.ts',
      {
        internationalization: { locales: ['en', 'ja'], defaultLocale: 'ja' },
      }
    );
    writeFixture(
      'project/app/package.json',
      JSON.stringify({ name: 'preset-app', private: true })
    );
    writeTypeScriptConfig('project/app/intlayer.config.ts', {
      preset: '../shared/intlayer.config.ts',
    });

    const { configuration, presetFilePaths } = getConfigurationAndFilePath({
      baseDir: join(fixtureDirectory, 'project/app'),
    });

    expect(configuration.internationalization.locales).toEqual(['en', 'ja']);
    expect(configuration.internationalization.defaultLocale).toBe('ja');
    expect(presetFilePaths).toEqual([presetPath]);
  });
});
