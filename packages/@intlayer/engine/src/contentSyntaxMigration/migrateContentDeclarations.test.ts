import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { CONTENT_SYNTAX_MIGRATION_DOC_URL } from '@intlayer/core/messageFormat';
import { migrateContentDeclarations } from './migrateContentDeclarations';

let baseDir: string;
let messages: string[];

const logger = (content: unknown) => {
  messages.push([content].flat().join(' '));
};

const write = async (filePath: string, content: string) => {
  await mkdir(dirname(join(baseDir, filePath)), { recursive: true });
  await writeFile(join(baseDir, filePath), content);
};

const read = (filePath: string) => readFile(join(baseDir, filePath), 'utf8');

const V9_JSON_DECLARATION = `{
  // Home page
  "key": "home",
  "content": {
    "title": { "nodeType": "translation", "translation": { "en": "Hi" } }
  }
}
`;

const V9_YAML_DECLARATION = `key: about
content:
  title:
    nodeType: translation
    translation:
      en: About
`;

const V9_SCRIPT_DECLARATION = `export default {
  key: 'legacy',
  content: {
    title: { nodeType: 'translation', translation: { en: 'Old' } },
  },
};
`;

beforeEach(async () => {
  baseDir = await mkdtemp(join(tmpdir(), 'migrate-content-declarations-'));
  messages = [];

  await write('package.json', '{ "name": "fixture" }');
  await write('src/home.content.jsonc', V9_JSON_DECLARATION);
  await write('packages/web/src/about.content.yaml', V9_YAML_DECLARATION);
  await write('src/legacy.content.ts', V9_SCRIPT_DECLARATION);
  await write(
    'messages/en.json',
    '{ "nav": { "home": { "nodeType": "translation", "translation": { "en": "Home" } } } }\n'
  );
  // Never project sources
  await write(
    'node_modules/lib/data.content.json',
    '{ "key": "lib", "content": { "a": { "nodeType": "translation", "translation": { "en": "x" } } } }'
  );
  await write(
    'src/up-to-date.content.json',
    '{ "key": "ok", "content": { "a": { "$t": { "en": "x" } } } }\n'
  );
});

afterEach(async () => {
  await rm(baseDir, { recursive: true, force: true });
});

describe('migrateContentDeclarations', () => {
  it('converts the data files of every workspace, comments kept', async () => {
    const result = await migrateContentDeclarations(baseDir, { logger });

    expect(result.convertedFilePaths.sort()).toEqual(
      [
        join(baseDir, 'messages/en.json'),
        join(baseDir, 'packages/web/src/about.content.yaml'),
        join(baseDir, 'src/home.content.jsonc'),
      ].sort()
    );
    expect(result.reformattedFilePaths).toEqual([]);

    expect(await read('src/home.content.jsonc')).toBe(`{
  // Home page
  "key": "home",
  "content": {
    "title": {
      "$t": { "en": "Hi" }
    }
  }
}
`);
    expect(await read('packages/web/src/about.content.yaml')).toBe(`key: about
content:
  title:
    $t:
      en: About
`);
    expect(JSON.parse(await read('messages/en.json'))).toEqual({
      nav: { home: { $t: { en: 'Home' } } },
    });
    expect(await read('node_modules/lib/data.content.json')).toContain(
      'nodeType'
    );
  });

  it('reports the v9 nodes of script declarations without rewriting them', async () => {
    const result = await migrateContentDeclarations(baseDir, { logger });

    expect(result.scriptNodes).toEqual([
      {
        filePath: join(baseDir, 'src/legacy.content.ts'),
        line: 4,
        nodeType: 'translation',
      },
    ]);
    expect(await read('src/legacy.content.ts')).toBe(V9_SCRIPT_DECLARATION);
    expect(
      messages.some((message) => message.includes('src/legacy.content.ts:4'))
    ).toBe(true);
  });

  it('lists the files to convert in a dry run, writing none', async () => {
    const result = await migrateContentDeclarations(baseDir, {
      dryRun: true,
      logger,
    });

    expect(result.convertedFilePaths).toHaveLength(3);
    expect(await read('src/home.content.jsonc')).toBe(V9_JSON_DECLARATION);
    expect(await read('packages/web/src/about.content.yaml')).toBe(
      V9_YAML_DECLARATION
    );
  });

  it('ends with the migration doc and the git diff invitation', async () => {
    await migrateContentDeclarations(baseDir, { logger });

    const lastMessage = messages.at(-1) ?? '';

    expect(lastMessage).toContain(CONTENT_SYNTAX_MIGRATION_DOC_URL);
    expect(lastMessage).toContain('git diff');
  });

  it('only reads the given files', async () => {
    const result = await migrateContentDeclarations(baseDir, {
      filePaths: ['src/home.content.jsonc'],
      logger,
    });

    expect(result.convertedFilePaths).toEqual([
      join(baseDir, 'src/home.content.jsonc'),
    ]);
    expect(await read('messages/en.json')).toContain('nodeType');
  });

  it('leaves out the ignored paths', async () => {
    const result = await migrateContentDeclarations(baseDir, {
      ignore: ['packages/**', 'messages/**'],
      logger,
    });

    expect(result.convertedFilePaths).toEqual([
      join(baseDir, 'src/home.content.jsonc'),
    ]);
  });

  it('says so when every file is up to date', async () => {
    await migrateContentDeclarations(baseDir, { logger });
    messages = [];

    const result = await migrateContentDeclarations(baseDir, {
      ignore: ['src/legacy.content.ts'],
      logger,
    });

    expect(result.convertedFilePaths).toEqual([]);
    expect(messages.join('\n')).toContain('already use the v10');
  });
});
