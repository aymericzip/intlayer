import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import {
  mkdir,
  mkdtemp,
  readFile,
  rm,
  symlink,
  writeFile,
} from 'node:fs/promises';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { buildConfigurationFields } from '@intlayer/config/node';
import type {
  CustomIntlayerConfig,
  IntlayerConfig,
} from '@intlayer/types/config';
import {
  clearV9ContentFilePaths,
  getV9ContentFilePaths,
} from './contentSyntaxMigration/v9ContentReadLayer';
import { prepareIntlayer } from './prepareIntlayer';
import { CI_ENVIRONMENT_VARIABLES } from './utils/isContinuousIntegration';
import { writeOutputVersion } from './utils/outputVersion';

/**
 * v9 → v10 content syntax in `prepareIntlayer`: rewritten in development,
 * converted in memory in a build.
 */

let baseDir: string;
let savedEnvironment: Record<string, string | undefined>;

const INTLAYER_PACKAGE_DIRECTORY = resolve(
  dirname(createRequire(import.meta.url).resolve('intlayer')),
  '../..'
);

const V9_DECLARATION = `{
  // Home page
  "key": "home",
  "content": {
    "title": { "nodeType": "translation", "translation": { "en": "Hi", "fr": "Salut" } }
  }
}
`;

const getConfiguration = (): IntlayerConfig =>
  buildConfigurationFields(
    {
      internationalization: { locales: ['en', 'fr'], defaultLocale: 'en' },
      log: { mode: 'disabled' },
      editor: { enabled: false },
    } as CustomIntlayerConfig,
    baseDir
  );

const write = async (filePath: string, content: string) => {
  await mkdir(dirname(join(baseDir, filePath)), { recursive: true });
  await writeFile(join(baseDir, filePath), content);
};

const readDeclaration = () =>
  readFile(join(baseDir, 'src/home.content.json'), 'utf8');

const readBuilt = async (configuration: IntlayerConfig, key: string) =>
  JSON.parse(
    await readFile(
      join(configuration.system.dictionariesDir, `${key}.json`),
      'utf8'
    )
  );

beforeEach(async () => {
  baseDir = await mkdtemp(join(tmpdir(), 'prepare-content-migration-'));
  await write('package.json', '{ "name": "fixture", "private": true }');
  await mkdir(join(baseDir, 'node_modules'));
  await symlink(
    INTLAYER_PACKAGE_DIRECTORY,
    join(baseDir, 'node_modules/intlayer'),
    'junction'
  );
  await write('src/home.content.json', V9_DECLARATION);

  // The tests decide whether the run is a CI one
  savedEnvironment = Object.fromEntries(
    CI_ENVIRONMENT_VARIABLES.map((name) => [name, process.env[name]])
  );
  for (const name of CI_ENVIRONMENT_VARIABLES) {
    Reflect.deleteProperty(process.env, name);
  }

  clearV9ContentFilePaths();
});

afterEach(async () => {
  for (const [name, value] of Object.entries(savedEnvironment)) {
    if (value === undefined) Reflect.deleteProperty(process.env, name);
    else process.env[name] = value;
  }

  await rm(baseDir, { recursive: true, force: true });
});

describe('prepareIntlayer content syntax migration', () => {
  it('rewrites the v9 declarations in development', async () => {
    const configuration = getConfiguration();

    await prepareIntlayer(configuration, { forceRun: true, env: 'dev' });

    const declaration = await readDeclaration();

    expect(declaration).toContain('// Home page');
    expect(declaration).toContain('"$t"');
    expect(declaration).not.toContain('nodeType');
    expect((await readBuilt(configuration, 'home')).content).toEqual({
      $t: { en: { title: 'Hi' }, fr: { title: 'Salut' } },
    });
    expect(getV9ContentFilePaths()).toEqual([]);
  });

  it('rewrites them when the output was built by v9', async () => {
    const configuration = getConfiguration();

    await writeOutputVersion(configuration, '9.5.0');
    await prepareIntlayer(configuration, { env: 'dev' });

    expect(await readDeclaration()).not.toContain('nodeType');
  });

  it('converts them in memory in a production build, sources untouched', async () => {
    const configuration = getConfiguration();

    await prepareIntlayer(configuration, { forceRun: true, env: 'prod' });

    expect(await readDeclaration()).toBe(V9_DECLARATION);
    expect((await readBuilt(configuration, 'home')).content).toEqual({
      $t: { en: { title: 'Hi' }, fr: { title: 'Salut' } },
    });
    expect(getV9ContentFilePaths()).toEqual(['src/home.content.json']);
  });

  it('never rewrites them on a CI, even in development mode', async () => {
    process.env.CI = 'true';

    await prepareIntlayer(getConfiguration(), { forceRun: true, env: 'dev' });

    expect(await readDeclaration()).toBe(V9_DECLARATION);
  });
});
