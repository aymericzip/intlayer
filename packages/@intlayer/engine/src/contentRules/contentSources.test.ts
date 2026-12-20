import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { normalizePath } from '@intlayer/config/utils';
import type { ContentFormat, ContentRule } from '@intlayer/types/contentRule';
import { CONTENT_FORMATS, getContentFormatConvention } from './contentFormats';
import { getContentRulesFingerprint } from './contentRulesFingerprint';
import {
  getContentSources,
  isContentDeclarationFile,
  listContentDeclarations,
} from './contentSources';
import { resolveContentRules } from './resolveContentRules';

let baseDir: string;

const resolveRules = (content: ContentRule[]) =>
  resolveContentRules({
    content,
    system: { baseDir },
    internationalization: { locales: ['en', 'fr'], defaultLocale: 'en' },
  });

const touch = async (...filePaths: string[]) => {
  for (const filePath of filePaths) {
    await mkdir(dirname(join(baseDir, filePath)), { recursive: true });
    await writeFile(join(baseDir, filePath), 'export default {};\n');
  }
};

const list = async (content: ContentRule[]) => {
  const sources = getContentSources(await resolveRules(content), baseDir);
  const filePaths = await listContentDeclarations(sources, {
    baseDir,
    excludedPath: ['**/node_modules/**'],
  });

  return filePaths
    .map((filePath) =>
      normalizePath(filePath).slice(normalizePath(baseDir).length + 1)
    )
    .sort();
};

beforeEach(async () => {
  baseDir = await mkdtemp(join(tmpdir(), 'content-sources-'));
  await touch(
    'src/app.content.ts',
    'src/components/button.content.tsx',
    'lib/shared.content.json',
    'node_modules/pkg/ignored.content.ts',
    'src/notContent.ts'
  );
});

afterEach(async () => {
  await rm(baseDir, { recursive: true, force: true });
});

describe('getContentSources', () => {
  it('reads every declaration of the project by default', async () => {
    expect(await list([{}])).toEqual([
      'lib/shared.content.json',
      'src/app.content.ts',
      'src/components/button.content.tsx',
    ]);
  });

  it('is not limited by the default declaration glob', async () => {
    expect(await list([{ content: '**/*.content.*' }])).toHaveLength(3);
  });

  it('is limited by a declaration glob', async () => {
    expect(await list([{ content: '/src/**/*.content.*' }])).toEqual([
      'src/app.content.ts',
      'src/components/button.content.tsx',
    ]);
  });

  it('also reads where the compiler writes, once limited', async () => {
    await touch('i18n/app.content.json');

    expect(
      await list([
        { content: '/lib/**/*.content.*' },
        { code: 'src/**/*.tsx', content: '/i18n/{{fileName}}.content.json' },
      ])
    ).toEqual(['i18n/app.content.json', 'lib/shared.content.json']);
  });

  it('ignores message files', async () => {
    await touch('messages/en.json');

    expect(await list([{ format: 'next-intl' }])).not.toContain(
      'messages/en.json'
    );
  });
});

describe('isContentDeclarationFile', () => {
  it('tells a declaration of the sources', async () => {
    const sources = getContentSources(
      await resolveRules([{ content: '/src/**/*.content.*' }]),
      baseDir
    );
    const isDeclaration = (filePath: string) =>
      isContentDeclarationFile(join(baseDir, filePath), sources, {
        baseDir,
        excludedPath: ['**/node_modules/**'],
      });

    expect(isDeclaration('src/app.content.ts')).toBe(true);
    expect(isDeclaration('lib/shared.content.json')).toBe(false);
    expect(isDeclaration('src/app.ts')).toBe(false);
    expect(isDeclaration('src/node_modules/x/a.content.ts')).toBe(false);
  });
});

describe('getContentRulesFingerprint', () => {
  it('stays the same for the same rules written again', async () => {
    const write = (): ContentRule[] => [
      {
        code: 'src/**/*.tsx',
        content: ({ fileName }) => `./${fileName}.content.json`,
        key: ({ componentName }) => `app-${componentName}`,
      },
    ];

    expect(getContentRulesFingerprint(await resolveRules(write()))).toBe(
      getContentRulesFingerprint(await resolveRules(write()))
    );
  });

  it.each<[string, ContentRule]>([
    ['the path', { content: '/i18n/{{locale}}.json' }],
    ['the key', { key: ({ componentName }) => `x-${componentName}` }],
    ['the fill', { fill: { fr: '/fr/{{key}}.json' } }],
    ['read-only', { readOnly: true }],
    ['the priority', { priority: 5 }],
    ['the code', { code: 'lib/**/*.tsx' }],
  ])('changes with %s', async (_name, change) => {
    const base: ContentRule = {
      code: 'src/**/*.tsx',
      content: '/messages/{{locale}}.json',
    };

    expect(getContentRulesFingerprint(await resolveRules([base]))).not.toBe(
      getContentRulesFingerprint(await resolveRules([{ ...base, ...change }]))
    );
  });
});

describe('content formats', () => {
  it('defaults to Intlayer content', () => {
    expect(getContentFormatConvention(undefined)).toBe(
      CONTENT_FORMATS.intlayer
    );
  });

  it.each(
    Object.entries(CONTENT_FORMATS).filter(
      ([, convention]) => 'defaultContent' in convention
    )
  )('gives %s a default path per locale', (_format, convention) => {
    expect((convention as { defaultContent: string }).defaultContent).toMatch(
      /^\/.*\{\{locale\}\}/
    );
  });

  it('names a dictionary for every file that is not split', () => {
    const formats = Object.entries(CONTENT_FORMATS) as [
      ContentFormat,
      (typeof CONTENT_FORMATS)[ContentFormat],
    ][];

    for (const [format, convention] of formats) {
      if (convention.splitKeys !== false) continue;

      expect(
        'defaultKey' in convention && convention.defaultKey,
        format
      ).toBeTruthy();
    }
  });
});
