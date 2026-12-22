import { describe, expect, it } from 'bun:test';
import type { ContentConfig, ContentRule } from '@intlayer/types/config';
import { getPathTemplate, renderPathTemplate } from './contentPath';
import {
  findRuleForComponent,
  findRuleForContentFile,
  findRulesForComponent,
  findRulesForContentFile,
  hasAmbiguousMatch,
} from './findContentRule';
import {
  compareSpecificity,
  compilePathPattern,
  expandBraces,
  getDirectoryPattern,
  getStaticDirectory,
  joinPattern,
  matchPathPattern,
  toGlob,
} from './pathPattern';
import {
  type ContentRulesConfiguration,
  resolveContentRules,
} from './resolveContentRules';

const baseDir = '/project';

const getConfiguration = (
  content: ContentRule[] = [{}]
): ContentRulesConfiguration => ({
  content: { rules: content },
  system: { baseDir },
  internationalization: { locales: ['en', 'fr', 'pt-BR'], defaultLocale: 'en' },
});

const resolveRules = (...content: ContentRule[]) =>
  resolveContentRules(getConfiguration(content));

describe('path patterns', () => {
  it('matches globs', () => {
    const matches = (pattern: string, path: string) =>
      matchPathPattern(path, compilePathPattern(pattern)) !== undefined;

    expect(matches('src/**/*.tsx', 'src/Hero.tsx')).toBe(true);
    expect(matches('src/**/*.tsx', 'src/a/b/Hero.tsx')).toBe(true);
    expect(matches('src/**/*.tsx', 'lib/Hero.tsx')).toBe(false);
    expect(matches('src/*/Hero.tsx', 'src/a/b/Hero.tsx')).toBe(false);
    expect(matches('src/**', 'src/a/b/Hero.tsx')).toBe(true);
    expect(matches('**/*', '../shared/Hero.tsx')).toBe(true);
    expect(matches('src/page?.ts', 'src/page1.ts')).toBe(true);
    expect(matches('src/page[0-9].ts', 'src/page1.ts')).toBe(true);
    expect(matches('src/page[!0-9].ts', 'src/page1.ts')).toBe(false);
    expect(
      matches('app/[locale]/(shop)/*.tsx', 'app/[locale]/(shop)/a.tsx')
    ).toBe(true);
    expect(matches('src/a.b.ts', 'src/aXb.ts')).toBe(false);
  });

  it('captures the variables, repeated ones having one value', () => {
    const pattern = compilePathPattern('src/{{key}}/{{key}}.{{locale}}.json');

    expect(matchPathPattern('src/hero/hero.fr.json', pattern)).toEqual({
      key: 'hero',
      locale: 'fr',
    });
    expect(matchPathPattern('src/hero/footer.fr.json', pattern)).toBe(
      undefined
    );
  });

  it('expands braces, variables left alone', () => {
    expect(expandBraces('src/{a,b}/{{key}}.{ts,tsx}')).toEqual([
      'src/a/{{key}}.ts',
      'src/a/{{key}}.tsx',
      'src/b/{{key}}.ts',
      'src/b/{{key}}.tsx',
    ]);
  });

  it('derives globs and directories', () => {
    expect(toGlob('app/(shop)/{{key}}.json')).toBe('app/\\(shop\\)/*.json');
    expect(toGlob('./src/**/*.content.*')).toBe('src/**/*.content.*');
    expect(getStaticDirectory('src/i18n/{{locale}}/*.json')).toBe('src/i18n');
    expect(getStaticDirectory('src/i18n/en.json')).toBe('src/i18n');
    expect(getDirectoryPattern('src/**/*.tsx')).toBe('src/**');
    expect(getDirectoryPattern('src/**')).toBe('src/**');
    expect(joinPattern('src/**', './{{locale}}/a.json')).toBe(
      'src/**/{{locale}}/a.json'
    );
    expect(joinPattern('src/ui', '../a.json')).toBe('src/a.json');
    expect(joinPattern('', '../../a.json')).toBe('../../a.json');
  });

  it.each([
    ['src/pages/home/**/*.tsx', 'src/**/*.tsx'],
    ['src/components/Hero.tsx', 'src/components/**/*.tsx'],
    ['src/*/Hero.tsx', 'src/**/Hero.tsx'],
    ['src/pages/home/**/*.tsx', 'src/**/index.tsx'],
    ['locales/{{locale}}/home.json', 'locales/{{locale}}/{{key}}.json'],
    ['src/**/*.tsx', 'src/**/*'],
  ])('%s is more precise than %s', (precise, loose) => {
    const [first, second] = [precise, loose].map(
      (pattern) => compilePathPattern(pattern).specificity
    );

    expect(compareSpecificity(first!, second!)).toBeGreaterThan(0);
    expect(compareSpecificity(second!, first!)).toBeLessThan(0);
  });
});

describe('content paths', () => {
  it('renders templates, with the names i18next gives to the variables', () => {
    expect(
      renderPathTemplate('/{{ lng }}/{{ns}}.json', {
        locale: 'fr',
        key: 'home',
      })
    ).toBe('/fr/home.json');
    expect(() => renderPathTemplate('/{{unknown}}.json', {})).toThrow(
      'Unknown variable `{{unknown}}`'
    );
  });

  it('evaluates functions with a real locale', async () => {
    const directories: Record<string, string> = { en: 'english' };

    expect(
      await getPathTemplate(
        ({ locale, key }) => `/${directories[locale]}/${key}.json`,
        'en'
      )
    ).toBe('/english/{{key}}.json');
  });
});

describe('resolveContentRules', () => {
  it('ends with the fallback rule', async () => {
    const rules = await resolveRules();

    expect(rules).toHaveLength(1);
    expect(rules[0]).toMatchObject({
      index: -1,
      content: { kind: 'declaration', isComponentRelative: true },
      splitKeys: false,
    });
    expect(rules[0]?.content?.path).toBe('./{{fileName}}{{extension}}');
  });

  it.each([
    ['next-intl', 'icu', true, 'messages/fr.json'],
    ['react-intl', 'icu', 'key-prefix', 'src/i18n/fr.json'],
    ['i18next', 'i18next', false, 'src/locales/fr/{{key}}.json'],
    ['vue-i18n', 'vue-i18n', false, 'locales/fr/{{key}}.json'],
    ['lingui', 'icu', false, 'src/locales/fr/{{key}}.po'],
  ] as const)(
    'applies the conventions of %s',
    async (format, syntax, splitKeys, frenchPath) => {
      const [rule] = await resolveRules({ format });

      expect(rule).toMatchObject({ syntax, splitKeys });
      expect(
        rule?.content?.patterns.find(({ locale }) => locale === 'fr')?.source
      ).toBe(frenchPath);
    }
  );

  it('resolves paths from the component only with a `code`', async () => {
    const getSources = async (rule: ContentRule) =>
      (await resolveRules(rule))[0]?.content?.patterns.map(
        ({ source }) => source
      );

    expect(await getSources({ content: './messages/all.json' })).toEqual([
      'messages/all.json',
    ]);
    expect(await getSources({ content: '/messages/all.json' })).toEqual([
      'messages/all.json',
    ]);
    expect(await getSources({ content: '/project/messages/all.json' })).toEqual(
      ['messages/all.json']
    );
    expect(await getSources({ content: '../shared/all.json' })).toEqual([
      '../shared/all.json',
    ]);
    expect(
      await getSources({
        code: ['src/**/*.{ts,tsx}', 'lib/*.ts'],
        content: './i18n/{{componentName}}.json',
      })
    ).toEqual([
      'src/**/i18n/{{componentName}}.json',
      'lib/i18n/{{componentName}}.json',
    ]);
    expect(
      await getSources({ code: 'src/**', content: 'i18n/{{key}}.json' })
    ).toEqual(['i18n/{{key}}.json']);
  });

  it('splits a shared catalog unless the dictionary is named', async () => {
    const getSplitKeys = async (rule: ContentRule) =>
      (await resolveRules(rule))[0]?.splitKeys;
    const content = '/locales/{{locale}}/common.json';

    expect(await getSplitKeys({ content })).toBe(true);
    expect(await getSplitKeys({ content, key: 'common' })).toBe(false);
    expect(await getSplitKeys({ content, key: 'shop-{{key}}' })).toBe(true);
    expect(await getSplitKeys({ content, format: 'i18next' })).toBe(false);
    expect(await getSplitKeys({ content, splitKeys: 'key-prefix' })).toBe(
      'key-prefix'
    );
    expect(await getSplitKeys({ content: '/locales/{{key}}.json' })).toBe(
      false
    );
  });

  it('resolves the fill of each locale', async () => {
    const getFill = async (fill: ContentRule['fill']) =>
      (await resolveRules({ fill }))[0]?.fill;

    expect(await getFill(true)).toEqual({});
    expect(await getFill(false)).toEqual({
      en: false,
      fr: false,
      'pt-BR': false,
    });
    expect(
      await getFill({ en: true, fr: false, 'pt-BR': './pt.content.ts' })
    ).toEqual({
      fr: false,
      'pt-BR': expect.objectContaining({
        isPerLocale: true,
        patterns: [
          expect.objectContaining({
            source: 'pt.content.ts',
            locale: 'pt-BR',
          }),
        ],
      }),
    });
  });

  it('names the invalid rule', async () => {
    await expect(
      resolveRules({}, { name: 'web', content: '/locales/{{langue}}.json' })
    ).rejects.toThrow('Invalid content[1] (web): Unknown variable');
    await expect(
      resolveRules({
        content: ({ key }) => `/locales/${key.toUpperCase()}.json`,
      })
    ).rejects.toThrow('Unknown variable `{{KEY}}`');
    await expect(
      resolveRules({
        content: ({ key }) => `/locales/${key.replace('-', '/')}.json`,
      })
    ).rejects.toThrow('must only interpolate');
    await expect(resolveRules({ format: 'icu' })).rejects.toThrow(
      'no default path'
    );
    await expect(resolveRules({ content: '/src/i18n.ts' })).rejects.toThrow(
      'is not a content file'
    );
    await expect(
      resolveRules(
        { content: '/a/{{key}}.json', format: 'icu' },
        { content: '/a/{{key}}.json', format: 'i18next' }
      )
    ).rejects.toThrow('with two formats');
  });

  it('lets a declaration path transform its variables', async () => {
    const [rule] = await resolveRules({
      code: 'src/**/*.tsx',
      content: ({ key }) => `./${key.replace('-', '_')}.content.ts`,
    });

    expect(rule?.content?.kind).toBe('declaration');
  });

  it('resolves a configuration once', () => {
    const configuration = getConfiguration();

    expect(resolveContentRules(configuration)).toBe(
      resolveContentRules({ ...configuration })
    );
  });
});

describe('finding the rule of a file', () => {
  const findComponentRules = async (
    componentPath: string,
    content: Extract<ContentConfig, readonly unknown[]>
  ) => {
    const rules = await resolveRules(...content);
    return findRulesForComponent(componentPath, rules, baseDir);
  };

  it.each([
    ['src/pages/home/Hero.tsx', 'src/**/*.tsx', 'src/pages/home/**/*.tsx'],
    [
      'src/components/Hero.tsx',
      'src/components/**/*.tsx',
      'src/components/Hero.tsx',
    ],
    ['src/ui/Hero.tsx', 'src/**/Hero.tsx', 'src/*/Hero.tsx'],
    ['src/ui/Hero.tsx', 'src/**/*.tsx', 'src/{ui,shop}/**/*.{ts,tsx}'],
    ['src/pages/home/index.tsx', 'src/**/index.tsx', 'src/pages/home/**/*.tsx'],
  ])(
    'gives %s to the most precise rule, whatever the order',
    async (componentPath, loose, precise) => {
      for (const codes of [
        [loose, precise],
        [precise, loose],
      ]) {
        const [match] = await findComponentRules(
          componentPath,
          codes.map((code) => ({ code }))
        );

        expect(match?.rule.rule.code).toBe(precise);
      }
    }
  );

  it('gives a tie to the last rule', async () => {
    const matches = await findComponentRules(`${baseDir}/src/Hero.tsx`, [
      { code: 'src/*.tsx', name: 'first' },
      { code: 'src/*.tsx', name: 'last' },
    ]);

    expect(matches[0]?.rule.label).toBe('content[1] (last)');
    expect(hasAmbiguousMatch(matches)).toBe(true);
    expect(hasAmbiguousMatch(matches.slice(1))).toBe(false);
  });

  it('lets the most precise rule leave a file out', async () => {
    const rules = await resolveRules(
      { code: 'src/**/*.tsx', exclude: ['src/admin/**'], name: 'app' },
      { code: 'src/**', name: 'all' },
      { code: 'src/admin/public/**', name: 'public' }
    );
    const getLabels = (path: string) =>
      findRulesForComponent(path, rules, baseDir).map(({ rule }) => rule.label);

    expect(getLabels('src/Hero.tsx')[0]).toBe('content[0] (app)');
    // A broader rule does not take back what the closest one leaves out
    expect(getLabels('src/admin/Hero.tsx')).toEqual([]);
    // A rule of its own does
    expect(getLabels('src/admin/public/Hero.tsx')[0]).toBe(
      'content[2] (public)'
    );
    expect(getLabels('src/admin/styles.ts')[0]).toBe('content[1] (all)');
    expect(getLabels('lib/Hero.tsx')).toEqual(['default content rule']);
  });

  it('lets the most precise rule leave a content file out', async () => {
    const rules = await resolveRules(
      { code: 'src/**', exclude: ['src/legacy'] },
      { exclude: ['generated'] },
      { code: 'src/generated/**' }
    );
    const isKept = (path: string) =>
      findRulesForContentFile(path, rules, baseDir).length > 0;

    expect(isKept('src/hero.content.ts')).toBe(true);
    expect(isKept('src/legacy/hero.content.ts')).toBe(false);
    expect(isKept('lib/generated/hero.content.ts')).toBe(false);
    expect(isKept('src/generated/hero.content.ts')).toBe(true);
  });

  it('refuses an exclusion in `code`', async () => {
    await expect(
      resolveRules({ code: ['src/**', '!src/admin/**'] })
    ).rejects.toThrow('`exclude` of the rule');
  });

  it('never extracts to a rule without `code`', async () => {
    const rules = await resolveRules({ format: 'next-intl' });

    expect(findRuleForComponent('src/Hero.tsx', rules, baseDir).index).toBe(-1);
  });

  it('finds the rule of a content file', async () => {
    const rules = await resolveRules(
      { content: '/locales/{{locale}}/{{key}}.json', name: 'all' },
      { content: '/locales/{{locale}}/home.json', name: 'home' },
      {
        content: '/vendor/en/{{key}}.json',
        fill: '/translations/{{locale}}/{{key}}.json',
        name: 'vendor',
      }
    );
    const getLabel = (path: string) =>
      findRuleForContentFile(path, rules, baseDir)?.rule.rule.name;

    expect(getLabel(`${baseDir}/locales/fr/footer.json`)).toBe('all');
    expect(getLabel('locales/fr/home.json')).toBe('home');
    expect(getLabel('locales/de/home.json')).toBe(undefined);
    expect(getLabel('translations/pt-BR/home.json')).toBe('vendor');
    expect(
      findRuleForContentFile('translations/fr/a.json', rules, baseDir)
    ).toMatchObject({ field: 'fill', pattern: { locale: 'fr' } });
  });
});
