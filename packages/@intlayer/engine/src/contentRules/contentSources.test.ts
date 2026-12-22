import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, relative } from 'node:path';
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
    content: { rules: content },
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
  const excludedPath = ['**/node_modules/**', '**/dist/**'];
  const rules = await resolveRules(content);
  const sources = getContentSources(rules, baseDir, excludedPath);
  const filePaths = await listContentDeclarations(sources, { baseDir, rules });

  return filePaths
    .map((filePath) => normalizePath(relative(baseDir, filePath)))
    .sort();
};

beforeEach(async () => {
  // A project of a monorepo: its neighbours are out of the project
  baseDir = join(await mkdtemp(join(tmpdir(), 'content-sources-')), 'app');
  await touch(
    'src/app.content.ts',
    'src/components/button.content.tsx',
    'lib/shared.content.json',
    'node_modules/pkg/ignored.content.ts',
    'src/notContent.ts'
  );
});

afterEach(async () => {
  await rm(dirname(baseDir), { recursive: true, force: true });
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

  it('replaces the default extension with the one of a rule of the project', async () => {
    await touch('src/hero.i18n.ts', 'src/guide.fr.i18n.md');

    expect(
      await list([
        {
          code: '**/*',
          content: ({ componentName }) => `./${componentName}.i18n.ts`,
        },
      ])
    ).toEqual(['src/guide.fr.i18n.md', 'src/hero.i18n.ts']);
  });

  it('adds the extension of a rule to its directories only', async () => {
    await touch(
      'src/components/hero.i18n.ts',
      'src/components/guide.i18n.md',
      'lib/other.i18n.ts'
    );

    expect(
      await list([
        { code: 'src/components/**', content: './{{fileName}}.i18n.ts' },
      ])
    ).toEqual([
      'lib/shared.content.json',
      'src/app.content.ts',
      'src/components/button.content.tsx',
      'src/components/guide.i18n.md',
      'src/components/hero.i18n.ts',
    ]);
  });

  it('leaves the message files sharing the suffix to their rule', async () => {
    await touch('src/hero.i18n.ts', 'locales/shared.i18n.json');

    expect(
      await list([
        { code: '**/*', content: './{{fileName}}.i18n.ts' },
        { content: '/locales/{{key}}.i18n.json', format: 'icu' },
      ])
    ).toEqual(['src/hero.i18n.ts']);
  });

  it('adds the declarations next to the code of a design system', async () => {
    await touch(
      '../design-system/src/button.content.ts',
      '../design-system/src/Button.tsx',
      // Compiled copies of the declarations
      '../design-system/dist/button.content.mjs',
      'node_modules/ui/dist/card.content.js'
    );
    const projectFilePaths = [
      'lib/shared.content.json',
      'src/app.content.ts',
      'src/components/button.content.tsx',
    ];

    // The rest of the project keeps its default behaviour
    expect(
      await list([
        { code: '../design-system/src/**' },
        { code: '../design-system/dist/**' },
        { code: 'node_modules/ui/dist/**' },
      ])
    ).toEqual(['../design-system/src/button.content.ts', ...projectFilePaths]);
  });

  it('follows the exclude of the rule below its directory', async () => {
    expect(
      await list([{ content: '/src/**/*.content.*', exclude: ['components'] }])
    ).toEqual(['src/app.content.ts']);
  });

  it('reads compiled code a rule no longer excludes', async () => {
    await touch('../design-system/dist/button.content.mjs');

    expect(
      await list([{ code: '../design-system/dist/**', exclude: [] }])
    ).toContain('../design-system/dist/button.content.mjs');
  });

  it('reads the declarations of a rule the rest of the project leaves out', async () => {
    await touch('src/admin/page.content.ts', 'src/legacy/old.content.ts');

    const filePaths = await list([
      { exclude: ['src/admin', 'src/legacy'] },
      { code: 'src/admin/**' },
    ]);

    expect(filePaths).toContain('src/admin/page.content.ts');
    expect(filePaths).not.toContain('src/legacy/old.content.ts');
  });

  it('leaves out the declarations the closest rule excludes', async () => {
    await touch('src/admin/page.content.ts');

    const filePaths = await list([{ code: 'src/**', exclude: ['src/admin'] }]);

    expect(filePaths).toContain('src/app.content.ts');
    expect(filePaths).not.toContain('src/admin/page.content.ts');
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
    const rules = await resolveRules([{ content: '/src/**/*.content.*' }]);
    const sources = getContentSources(rules, baseDir);
    const isDeclaration = (filePath: string) =>
      isContentDeclarationFile(join(baseDir, filePath), sources, {
        baseDir,
        rules,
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
