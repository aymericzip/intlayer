import { describe, expect, it } from 'bun:test';
import type { Dictionary } from '@intlayer/types/dictionary';
import {
  findFieldUsageLocations,
  findKeyUsageLocations,
  type ProjectSources,
  scanDictionaryUsages,
} from './projectUsages';

const createSources = (
  files: Record<string, string>,
  dictionaries: Dictionary[] = []
): ProjectSources => {
  const readText = async (filePath: string) => files[filePath] ?? null;

  return {
    baseDir: '/project',
    defaultLocale: 'en',
    filePaths: Object.keys(files),
    readText,
    readSource: readText,
    getDictionaries: (dictionaryKey) =>
      dictionaries.filter(({ key }) => key === dictionaryKey),
  };
};

/** The text of each located span, by file name. */
const readLocations = async (
  files: Record<string, string>,
  locations: Awaited<ReturnType<typeof findKeyUsageLocations>>
): Promise<string[]> =>
  locations.map(({ uri, range }) => {
    const filePath = decodeURIComponent(new URL(uri).pathname);
    const line = files[filePath]?.split('\n')[range.start.line] ?? '';

    return `${filePath}: ${line.slice(range.start.character, range.end.character)}`;
  });

describe('findKeyUsageLocations', () => {
  it('finds direct, aliased, nested and template calls once each', async () => {
    const files = {
      '/project/direct.tsx': `const a = useIntlayer('home');`,
      '/project/aliased.tsx': `import { useIntlayer as useContent } from 'react-intlayer';\nuseContent('home');`,
      '/project/nested.tsx': `import { useTranslations } from 'next-intl';\nuseTranslations('home.hero');`,
      '/project/option.ts': `import { getTranslations } from 'next-intl/server';\ngetTranslations({ namespace: 'home' });`,
      '/project/App.vue': `<template>{{ useIntlayer('home').title }}</template>`,
      '/project/other.tsx': `useIntlayer('home-page');`,
    };

    expect(
      await readLocations(
        files,
        await findKeyUsageLocations('home', createSources(files))
      )
    ).toEqual([
      `/project/direct.tsx: useIntlayer('home'`,
      `/project/aliased.tsx: useContent('home'`,
      `/project/nested.tsx: useTranslations('home.hero'`,
      `/project/option.ts: { namespace: 'home'`,
      `/project/App.vue: useIntlayer('home'`,
    ]);
  });
});

describe('findFieldUsageLocations', () => {
  it('finds nested fields read through several callers', async () => {
    const files = {
      '/project/member.tsx': `const content = useIntlayer('home');\ncontent.hero.title;\ncontent.hero.text;`,
      '/project/compat.tsx': `import { useTranslation } from 'react-i18next';\nconst { t } = useTranslation('home');\nt('hero.title');`,
      '/project/aliased.tsx': `import { useIntlayer as useContent } from 'react-intlayer';\nconst { hero } = useContent('home');\nhero.title;`,
    };

    expect(
      await readLocations(
        files,
        await findFieldUsageLocations(
          'home',
          ['hero', 'title'],
          createSources(files)
        )
      )
    ).toEqual([
      '/project/member.tsx: title',
      `/project/compat.tsx: t('hero.title')`,
      '/project/aliased.tsx: title',
    ]);
  });

  it('finds the strings the compiler left in the component', async () => {
    const files = { '/project/Hero.tsx': '<h1>Welcome</h1>' };
    const dictionary: Dictionary = {
      key: 'hero',
      componentFilePath: 'Hero.tsx',
      content: { title: 'Welcome' },
    };

    expect(
      await readLocations(
        files,
        await findFieldUsageLocations(
          'hero',
          ['title'],
          createSources(files, [dictionary])
        )
      )
    ).toEqual(['/project/Hero.tsx: Welcome']);
  });
});

describe('scanDictionaryUsages', () => {
  it('reports the fields each file reads, files without usage left out', async () => {
    const usages = await scanDictionaryUsages(
      'home',
      createSources({
        '/project/a.tsx': `const { title } = useIntlayer('home');`,
        '/project/b.tsx': `const label = 'home';`,
        '/project/c.tsx': `const content = useIntlayer('home');\ncontent.hero.text;`,
      })
    );

    expect(usages.map(({ keysUsed }) => [...keysUsed])).toEqual([
      ['title'],
      ['hero', 'hero.text'],
    ]);
  });
});
