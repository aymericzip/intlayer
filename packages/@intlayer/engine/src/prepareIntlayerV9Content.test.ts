import { afterEach, beforeEach, describe, expect, it, spyOn } from 'bun:test';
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
import {
  buildConfigurationFields,
  getConfiguration as getConfigurationFile,
} from '@intlayer/config/node';
import type {
  CustomIntlayerConfig,
  IntlayerConfig,
} from '@intlayer/types/config';
import { migrateContentDeclarations } from './contentSyntaxMigration/migrateContentDeclarations';
import { prepareIntlayer } from './prepareIntlayer';

/**
 * A project in the v9 format stops at start: only `intlayer upgrade` converts
 * its configuration and content files.
 */

let baseDir: string;
let errorSpy: ReturnType<typeof spyOn>;

const INTLAYER_PACKAGE_DIRECTORY = resolve(
  dirname(createRequire(import.meta.url).resolve('intlayer')),
  '../..'
);

const V9_CONTENT = {
  title: { nodeType: 'translation', translation: { en: 'Hi', fr: 'Salut' } },
};

const V9_DECLARATION = JSON.stringify({ key: 'legacy', content: V9_CONTENT });

const getConfiguration = (): IntlayerConfig =>
  buildConfigurationFields(
    {
      internationalization: { locales: ['en', 'fr'], defaultLocale: 'en' },
      editor: { enabled: false },
      content: [
        {
          format: 'intlayer',
          content: ({ key, locale }) => `/messages/${locale}/${key}.json`,
        },
      ],
    } as CustomIntlayerConfig,
    baseDir
  );

const write = async (filePath: string, content: string) => {
  await mkdir(dirname(join(baseDir, filePath)), { recursive: true });
  await writeFile(join(baseDir, filePath), content);
};

beforeEach(async () => {
  errorSpy = spyOn(console, 'error').mockImplementation(() => {});
  baseDir = await mkdtemp(join(tmpdir(), 'prepare-v9-content-'));
  await write('package.json', '{ "name": "fixture", "private": true }');
  await mkdir(join(baseDir, 'node_modules'));
  await symlink(
    INTLAYER_PACKAGE_DIRECTORY,
    join(baseDir, 'node_modules/intlayer'),
    'junction'
  );
  await write('src/legacy.content.json', V9_DECLARATION);
  await write('messages/en/legacy-messages.json', JSON.stringify(V9_CONTENT));
  await write(
    'src/home.content.json',
    '{ "key": "home", "content": { "title": { "$t": { "en": "Hi" } } } }'
  );
});

afterEach(async () => {
  errorSpy.mockRestore();
  await rm(baseDir, { recursive: true, force: true });
});

const getPrepareError = async (
  configuration: IntlayerConfig,
  env: 'dev' | 'prod' = 'dev'
): Promise<string> =>
  prepareIntlayer(configuration, { env }).then(
    () => '',
    (error: Error) => error.message
  );

describe('prepareIntlayer with a v9 project', () => {
  it.each(['dev', 'prod'] as const)(
    'stops a %s run on v9 content files, sources untouched',
    async (env) => {
      const message = await getPrepareError(getConfiguration(), env);

      expect(message).toContain('src/legacy.content.json');
      expect(message).toContain('messages/en/legacy-messages.json');
      expect(message).not.toContain('home.content.json');
      expect(message).toContain('npx intlayer upgrade');
      expect(message).toContain(
        'Migration guide: https://intlayer.org/doc/releases/v10\n'
      );
      expect(message).toContain('Content syntax:');
      expect(
        await readFile(join(baseDir, 'src/legacy.content.json'), 'utf8')
      ).toBe(V9_DECLARATION);
    }
  );

  it('stops on a single v9 file, with a valid configuration and a fresh cache', async () => {
    await rm(join(baseDir, 'src/legacy.content.json'));
    await rm(join(baseDir, 'messages'), { recursive: true });
    await write(
      'intlayer.config.json',
      '{ "internationalization": { "locales": ["en", "fr"] } }'
    );
    expect(await getPrepareError(getConfigurationFile({ baseDir }))).toBe('');

    await write('src/legacy.content.json', V9_DECLARATION);

    const message = await getPrepareError(getConfigurationFile({ baseDir }));

    expect(message).toContain('src/legacy.content.json');
    expect(message).not.toContain('Configuration options');
  });

  it('stops again at the next start, and runs once the files are upgraded', async () => {
    expect(await getPrepareError(getConfiguration())).not.toBe('');
    expect(await getPrepareError(getConfiguration())).not.toBe('');

    await migrateContentDeclarations(baseDir, { logger: () => {} });

    expect(await getPrepareError(getConfiguration())).toBe('');
  });

  it('stops on the v9 options of the configuration file', async () => {
    await rm(join(baseDir, 'src/legacy.content.json'));
    await rm(join(baseDir, 'messages'), { recursive: true });
    await write(
      'intlayer.config.json',
      JSON.stringify({
        editor: { enabled: false, clientId: 'id' },
        content: { codeDir: ['src'] },
      })
    );

    const message = await getPrepareError(getConfigurationFile({ baseDir }));

    expect(message).toContain('editor.clientId');
    expect(message).toContain('content.codeDir');
    expect(message).not.toContain('editor.enabled');
    expect(message).toContain('npx intlayer upgrade');
    expect(message).toContain(
      'Migration guide: https://intlayer.org/doc/releases/v10'
    );
    expect(message).not.toContain('Content syntax:');
  });

  it('reads the nodes of a script, not its comments', async () => {
    await rm(join(baseDir, 'src/legacy.content.json'));
    await rm(join(baseDir, 'messages'), { recursive: true });
    await write(
      'src/script.content.js',
      "// nodeType: 'markdown'\nmodule.exports = { key: 'script', content: { title: 'Hi' } };"
    );
    expect(await getPrepareError(getConfiguration())).toBe('');

    await write(
      'src/script.content.js',
      "module.exports = { key: 'script', content: { title: { nodeType: 'markdown', markdown: 'Hi' } } };"
    );
    expect(await getPrepareError(getConfiguration())).toContain(
      'src/script.content.js'
    );
  });
});
