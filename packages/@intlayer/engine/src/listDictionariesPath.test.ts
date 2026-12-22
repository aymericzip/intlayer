import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, relative } from 'node:path';
import { EXCLUDED_PATHS } from '@intlayer/config/defaultValues';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { ContentRule } from '@intlayer/types/contentRule';
import { getContentFileMatcher } from './contentFiles';
import { listContentFiles, listDictionaries } from './listDictionariesPath';

describe('listDictionaries', () => {
  let testDir: string;

  /** Minimal configuration: only the fields the listing reads. */
  const createConfiguration = (
    content: ContentRule[],
    baseDir = testDir,
    excludedPath = ['**/node_modules/**', '**/dist/**']
  ): IntlayerConfig =>
    ({
      system: { baseDir },
      internationalization: { locales: ['en', 'fr'], defaultLocale: 'en' },
      content: { rules: content, exclude: excludedPath },
      log: { mode: 'disabled' },
    }) as unknown as IntlayerConfig;

  const createFiles = async (filePaths: string[], baseDir = testDir) => {
    for (const filePath of filePaths) {
      await mkdir(dirname(join(baseDir, filePath)), { recursive: true });
      await writeFile(join(baseDir, filePath), '{}');
    }
  };

  const list = async (content: ContentRule[]) =>
    (await listContentFiles(createConfiguration(content)))
      .map((filePath) => relative(testDir, filePath))
      .sort();

  beforeEach(async () => {
    testDir = await mkdtemp(join(tmpdir(), 'list-dictionaries-'));
  });

  afterEach(async () => {
    await rm(testDir, { recursive: true, force: true });
  });

  it.each(['My Project (2)', 'project [draft]', 'app {old}'])(
    'finds content files under a directory named "%s"',
    async (name) => {
      const baseDir = join(testDir, name);
      await createFiles(['src/hero.content.ts', 'locales/en.json'], baseDir);

      const files = await listContentFiles(
        createConfiguration(
          [{ format: 'next-intl', content: '/locales/{{locale}}.json' }],
          baseDir
        )
      );

      expect(files.map((file) => relative(baseDir, file)).sort()).toEqual([
        'locales/en.json',
        'src/hero.content.ts',
      ]);
    }
  );

  it('leaves the build outputs out, wherever the project is', async () => {
    const baseDir = join(testDir, 'build/out/app');
    await createFiles(
      [
        'src/hero.content.ts',
        'src/legacy/old.content.ts',
        'locales/en.json',
        'build/hero.content.ts',
        'out/hero.content.ts',
        'out/locales/en.json',
        '.next/standalone/src/hero.content.ts',
        '.next/standalone/locales/en.json',
      ],
      baseDir
    );
    const configuration = createConfiguration(
      [
        { format: 'next-intl', content: '/locales/{{locale}}.json' },
        {
          code: '**/*.tsx',
          content: './locales/{{locale}}.json',
          name: 'next to the components',
        },
      ],
      baseDir,
      [...EXCLUDED_PATHS, 'src/legacy/**']
    );

    const files = await listContentFiles(configuration);
    const { getFileType } = await getContentFileMatcher(configuration);

    expect(files.map((file) => relative(baseDir, file)).sort()).toEqual([
      'locales/en.json',
      'src/hero.content.ts',
    ]);
    // The watcher agrees
    expect(getFileType(join(baseDir, 'locales/en.json'))).toBe('catalog');
    expect(getFileType(join(baseDir, 'src/hero.content.ts'))).toBe(
      'declaration'
    );
    expect(getFileType(join(baseDir, 'out/locales/en.json'))).toBeUndefined();
    expect(getFileType(join(baseDir, 'out/hero.content.ts'))).toBeUndefined();
    expect(
      getFileType(join(baseDir, 'src/legacy/old.content.ts'))
    ).toBeUndefined();
  });

  it('finds every declaration extension whatever the rules', async () => {
    const files = ['a.content.ts', 'b.content.mdx', 'src/c.content.yml'];
    await createFiles([...files, 'd.ts', 'dist/e.content.ts']);

    expect(await list([])).toEqual(files);
    expect(
      await list([{ code: 'src/**', content: './{{fileName}}.content.json' }])
    ).toEqual(files);
  });

  it('limits the search to the globs of the rules without code', async () => {
    await createFiles([
      'src/a.content.ts',
      'other/b.content.ts',
      'shared/dist/c.content.ts',
    ]);

    expect(await list([{ content: '/src/**/*.content.*' }])).toEqual([
      'src/a.content.ts',
    ]);
    // An explicit directory wins over the exclusion that contains it
    expect(
      await list([
        { content: '/src/**/*.content.*' },
        { content: '/shared/dist/**/*.content.*' },
      ])
    ).toEqual(['shared/dist/c.content.ts', 'src/a.content.ts']);
  });

  it('finds the declarations of an installed package', async () => {
    await createFiles(['src/a.content.ts']);
    const packageDir = 'node_modules/@acme/ui';
    await createFiles([`${packageDir}/lib/button.content.ts`]);
    await writeFile(
      join(testDir, packageDir, 'package.json'),
      '{ "name": "@acme/ui", "version": "1.0.0" }'
    );
    await writeFile(join(testDir, 'package.json'), '{ "name": "app" }');

    const files = await listDictionaries(
      createConfiguration([
        { content: '/src/**/*.content.*' },
        { content: '@acme/ui/lib/**/*.content.*' },
      ])
    );

    expect(files.map((file) => file.split('/').pop()).sort()).toEqual([
      'a.content.ts',
      'button.content.ts',
    ]);
  });

  it('searches a component-relative catalog next to the components only', async () => {
    await createFiles([
      'src/home/en/hero.json',
      'src/home/fr/hero.json',
      'other/en/hero.json',
    ]);

    expect(
      await list([
        {
          code: 'src/**/*.tsx',
          content: './{{locale}}/{{componentName}}.json',
        },
      ])
    ).toEqual(['src/home/en/hero.json', 'src/home/fr/hero.json']);
  });
});
