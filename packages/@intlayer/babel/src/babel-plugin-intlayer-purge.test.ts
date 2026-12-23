import { beforeEach, describe, expect, it } from 'bun:test';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  REACT_I18NEXT_CALLERS,
  SVELTE_I18N_CALLERS,
} from '@intlayer/config/callers';
import type { LogConfig } from '@intlayer/types/config';
import {
  type PurgePluginOptions,
  runIntlayerPurgePipeline,
} from './babel-plugin-intlayer-purge';
import { getDictionaryFieldNames } from './pruneContext';

// ── Fixtures ──────────────────────────────────────────────────────────────────

/** A compiled translation node, as emitted by `intlayer build`. */
const translationNode = (value: string) => ({
  $t: { en: value },
});

/**
 * Builds a throwaway project holding one compiled dictionary with a consumed
 * field and an unused one, plus the component that reads the consumed field.
 */
const createProjectFixture = () => {
  const baseDir = mkdtempSync(join(tmpdir(), 'intlayer-purge-'));
  const dictionariesDir = join(baseDir, '.intlayer', 'dictionaries');
  const dynamicDictionariesDir = join(
    baseDir,
    '.intlayer',
    'dynamic_dictionaries'
  );
  const componentFilePath = join(baseDir, 'Component.tsx');

  mkdirSync(dictionariesDir, { recursive: true });

  writeFileSync(
    join(dictionariesDir, 'about.json'),
    JSON.stringify({
      key: 'about',
      content: {
        title: translationNode('Title'),
        unusedField: translationNode('Unused'),
      },
    }),
    'utf-8'
  );

  writeFileSync(
    componentFilePath,
    `
      import { useIntlayer } from 'react-intlayer';

      export const Component = () => {
        const { title } = useIntlayer('about');
        return title;
      };
    `,
    'utf-8'
  );

  return {
    baseDir,
    dictionariesDir,
    dynamicDictionariesDir,
    componentFilePath,
  };
};

/** Reads the compiled dictionary back from disk. */
const readDictionary = (dictionariesDir: string): Record<string, unknown> =>
  JSON.parse(
    readFileSync(join(dictionariesDir, 'about.json'), 'utf-8')
  ) as Record<string, unknown>;

// ── Log capture ───────────────────────────────────────────────────────────────

type CapturedLogs = {
  /** Every line printed, whatever its level, flattened to a single string. */
  lines: string[];
  /** Only the lines printed at `warn` level. */
  warnings: string[];
  /** The `log` config wiring the capture in. */
  logConfig: { log: LogConfig };
};

/**
 * Matches the ANSI colour sequences the logger emits. Built from the escape
 * character's code point so the pattern holds no literal control character.
 */
const ANSI_COLOR_PATTERN = new RegExp(
  `${String.fromCharCode(27)}\\[[0-9;]*m`,
  'g'
);

/** Drops the ANSI colour codes the logger adds, so assertions read the text. */
const stripAnsiCodes = (value: string): string =>
  value.replace(ANSI_COLOR_PATTERN, '');

/**
 * Captures what the pipeline reports by overriding the logger's output
 * functions, so the assertions read the real formatted messages.
 */
const captureLogs = (mode: LogConfig['mode'] = 'verbose'): CapturedLogs => {
  const lines: string[] = [];
  const warnings: string[] = [];

  const record =
    (target: string[]) =>
    (...parts: unknown[]) => {
      const line = stripAnsiCodes(parts.map(String).join(' '));
      lines.push(line);
      if (target !== lines) target.push(line);
    };

  return {
    lines,
    warnings,
    logConfig: {
      log: {
        mode,
        prefix: '',
        info: record(lines),
        log: record(lines),
        warn: record(warnings),
        error: record(warnings),
        debug: record(lines),
      },
    },
  };
};

// ── Options ───────────────────────────────────────────────────────────────────

const buildOptions = (
  fixture: ReturnType<typeof createProjectFixture>,
  overrides: Partial<PurgePluginOptions> = {}
): PurgePluginOptions => ({
  baseDir: fixture.baseDir,
  purge: true,
  minify: true,
  optimize: true,
  editorEnabled: false,
  dictionariesDir: fixture.dictionariesDir,
  dynamicDictionariesDir: fixture.dynamicDictionariesDir,
  componentFilesList: [fixture.componentFilePath],
  dictionaryKeyToImportModeMap: { about: 'static' },
  ...overrides,
});

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('runIntlayerPurgePipeline', () => {
  let fixture: ReturnType<typeof createProjectFixture>;

  beforeEach(() => {
    fixture = createProjectFixture();
  });

  it('removes unused fields and renames the remaining ones', () => {
    const pruneContext = runIntlayerPurgePipeline(buildOptions(fixture));

    // `title` sorts before `unusedField`, so it takes the first alias.
    expect(readDictionary(fixture.dictionariesDir)).toEqual({
      key: 'about',
      content: { a: translationNode('Title') },
    });

    expect(pruneContext.dictionaryKeyToFieldUsageMap.get('about')).toEqual(
      new Set(['title'])
    );
  });

  it('never renames `$` keys and prunes escaped fields by their read name', () => {
    writeFileSync(
      join(fixture.dictionariesDir, 'about.json'),
      JSON.stringify({
        key: 'about',
        content: {
          $$price: translationNode('10'),
          $$unusedPrice: translationNode('20'),
          count: { $plural: { other: { label: 'Items' } }, $variable: 'n' },
          title: translationNode('Title'),
        },
      }),
      'utf-8'
    );
    writeFileSync(
      fixture.componentFilePath,
      `
        import { useIntlayer } from 'react-intlayer';

        export const Component = () => {
          const { $price, count, title } = useIntlayer('about');
          return [$price, count, title];
        };
      `,
      'utf-8'
    );

    runIntlayerPurgePipeline(buildOptions(fixture));

    expect(readDictionary(fixture.dictionariesDir)).toEqual({
      key: 'about',
      content: {
        $$price: translationNode('10'),
        a: { $plural: { other: { label: 'Items' } }, $variable: 'n' },
        b: translationNode('Title'),
      },
    });
  });

  it('keeps the import mode a later build reads from the dictionary', () => {
    const dictionaryPath = join(fixture.dictionariesDir, 'about.json');
    const dictionary = JSON.parse(readFileSync(dictionaryPath, 'utf-8'));
    writeFileSync(
      dictionaryPath,
      JSON.stringify({ ...dictionary, importMode: 'static' }),
      'utf-8'
    );

    runIntlayerPurgePipeline(buildOptions(fixture));

    expect(readDictionary(fixture.dictionariesDir)).toEqual({
      key: 'about',
      importMode: 'static',
      content: { a: translationNode('Title') },
    });
  });

  it('leaves announcing the enabled steps to the bundler plugin', () => {
    const { lines, logConfig } = captureLogs();

    runIntlayerPurgePipeline(buildOptions(fixture, { logConfig }));

    expect(lines).not.toContain('Dictionary purge enabled');
    expect(lines).not.toContain('Dictionary minification enabled');
  });

  it('reports the pruned fields and the build summary', () => {
    const { lines, logConfig } = captureLogs();

    runIntlayerPurgePipeline(buildOptions(fixture, { logConfig }));

    expect(lines).toContain('Pruned 1 unused field from about: unusedField');
    expect(lines).toContain('Pruned 1 unused field across 1 dictionary.');
  });

  it('keeps the per-field detail out of a non-verbose build', () => {
    const { lines, logConfig } = captureLogs('default');

    runIntlayerPurgePipeline(buildOptions(fixture, { logConfig }));

    // The summary is unconditional; the per-dictionary breakdown is verbose.
    expect(lines).toContain('Pruned 1 unused field across 1 dictionary.');
    expect(lines).not.toContain(
      'Pruned 1 unused field from about: unusedField'
    );
  });

  it('reports nothing when logging is disabled', () => {
    const { lines, warnings, logConfig } = captureLogs('disabled');

    runIntlayerPurgePipeline(buildOptions(fixture, { logConfig }));

    expect(lines).toEqual([]);
    expect(warnings).toEqual([]);
  });

  it('keeps purging for the visual editor but leaves the field names alone', () => {
    const { lines, logConfig } = captureLogs();

    const pruneContext = runIntlayerPurgePipeline(
      buildOptions(fixture, { logConfig, editorEnabled: true })
    );

    expect(lines).toContain(
      'Dictionary field renaming is disabled because editor.enabled is true — the editor needs complete keys'
    );

    // The unused field still goes — it is read by no component, so the editor
    // never renders it — but `title` keeps the name the editor resolves its
    // keyPath against.
    expect(readDictionary(fixture.dictionariesDir)).toEqual({
      key: 'about',
      content: { title: translationNode('Title') },
    });

    expect(pruneContext.dictionaryKeyToFieldUsageMap.get('about')).toEqual(
      new Set(['title'])
    );
    expect(pruneContext.dictionaryKeyToFieldRenameMap.size).toBe(0);
  });

  it('keeps a translated Markdown root intact without warning about field usage', () => {
    const dictionary = {
      key: 'about',
      content: {
        $t: {
          en: { $md: '# About' },
          fr: { $md: '# À propos' },
        },
      },
    };
    writeFileSync(
      join(fixture.dictionariesDir, 'about.json'),
      JSON.stringify(dictionary)
    );
    writeFileSync(
      fixture.componentFilePath,
      `
        import { useIntlayer } from 'react-intlayer';
        export const Component = () => {
          const markdown = useIntlayer('about');
          return <>{markdown}</>;
        };
      `
    );

    const { warnings, logConfig } = captureLogs();
    runIntlayerPurgePipeline(
      buildOptions(fixture, {
        logConfig,
        dictionaryFieldNames: getDictionaryFieldNames([dictionary]),
      })
    );

    expect(readDictionary(fixture.dictionariesDir)).toEqual(dictionary);
    expect(warnings).toEqual([]);
  });

  it.each([
    [
      'static',
      {
        $t: {
          en: { $md: '# About', $metadata: { title: 'About' } },
          fr: { $md: '# À propos', $metadata: { title: 'À propos' } },
        },
      },
    ],
    ['per-locale', { $md: '# About', $metadata: { title: 'About' } }],
  ])(
    'keeps a %s Markdown root read through its members',
    (_shape: string, content: Record<string, unknown>) => {
      const dictionary = { key: 'about', content };
      writeFileSync(
        join(fixture.dictionariesDir, 'about.json'),
        JSON.stringify(dictionary)
      );
      writeFileSync(
        fixture.componentFilePath,
        `
          import { useIntlayer } from 'react-intlayer';
          export const Component = () => {
            const markdown = useIntlayer('about');
            return <h1 title={markdown.value}>{markdown.metadata.title}</h1>;
          };
        `
      );

      runIntlayerPurgePipeline(
        buildOptions(fixture, {
          dictionaryFieldNames: getDictionaryFieldNames([dictionary]),
        })
      );

      expect(readDictionary(fixture.dictionariesDir)).toEqual(dictionary);
    }
  );

  it('warns about a dictionary whose consumption cannot be tracked', () => {
    writeFileSync(
      fixture.componentFilePath,
      `
        import { useIntlayer } from 'react-intlayer';

        export const Component = () => {
          const content = useIntlayer('about');
          return renderAnything(content);
        };
      `,
      'utf-8'
    );

    const { warnings, logConfig } = captureLogs();

    runIntlayerPurgePipeline(buildOptions(fixture, { logConfig }));

    expect(
      warnings.some(
        (warning) =>
          warning.includes('about') &&
          warning.includes('cannot be purged or minified')
      )
    ).toBe(true);
  });

  it('keeps the fields a source file it cannot parse may read', () => {
    const unparsableFilePath = join(fixture.baseDir, 'Unparsable.tsx');
    writeFileSync(
      unparsableFilePath,
      `import { useIntlayer } from 'react-intlayer';
       const { unusedField } = useIntlayer('about'); const = ;`,
      'utf-8'
    );

    runIntlayerPurgePipeline(
      buildOptions(fixture, {
        componentFilesList: [fixture.componentFilePath, unparsableFilePath],
      })
    );

    expect(readDictionary(fixture.dictionariesDir).content).toEqual({
      title: translationNode('Title'),
      unusedField: translationNode('Unused'),
    });
  });

  it('runs at most once per base directory', () => {
    const firstContext = runIntlayerPurgePipeline(buildOptions(fixture));

    const { lines, logConfig } = captureLogs();
    const secondContext = runIntlayerPurgePipeline(
      buildOptions(fixture, { logConfig })
    );

    // A second run would derive the aliases from the already-renamed JSON.
    expect(secondContext).toBe(firstContext);
    expect(lines).toEqual([]);
  });
});

describe('runIntlayerPurgePipeline with a fallback namespace', () => {
  it('keeps, unrenamed, a field a compat key reads through a fallback namespace', () => {
    const fixture = createProjectFixture();
    const dictionaries = [
      { key: 'app', content: { title: translationNode('Dashboard') } },
      {
        key: 'common',
        content: {
          actions: { save: translationNode('Save') },
          cancel: translationNode('Cancel'),
          unusedField: translationNode('Unused'),
        },
      },
    ];

    for (const dictionary of dictionaries) {
      writeFileSync(
        join(fixture.dictionariesDir, `${dictionary.key}.json`),
        JSON.stringify(dictionary),
        'utf-8'
      );
    }

    writeFileSync(
      fixture.componentFilePath,
      `
        import { useTranslation } from 'react-i18next';

        export const Component = () => {
          const { t } = useTranslation('app');
          const { t: tCommon } = useTranslation('common');
          return [t('title'), t('actions.save'), tCommon('cancel')];
        };
      `,
      'utf-8'
    );

    runIntlayerPurgePipeline(
      buildOptions(fixture, {
        compatCallers: REACT_I18NEXT_CALLERS,
        dictionaryFieldNames: getDictionaryFieldNames(dictionaries),
        dictionaryKeyToImportModeMap: { app: 'static', common: 'static' },
      })
    );

    const commonDictionary = JSON.parse(
      readFileSync(join(fixture.dictionariesDir, 'common.json'), 'utf-8')
    ) as { content: Record<string, unknown> };

    expect(Object.keys(commonDictionary.content).sort()).toEqual([
      'actions',
      'cancel',
    ]);
  });
});

describe('runIntlayerPurgePipeline with single file components', () => {
  it('keeps the fields a template reads through a message id', () => {
    const fixture = createProjectFixture();
    const pagePath = join(fixture.baseDir, 'Page.svelte');

    writeFileSync(
      pagePath,
      `<script>
        import { _ } from 'svelte-i18n';
      </script>
      <p>{$_('about.unusedField')}</p>`,
      'utf-8'
    );

    runIntlayerPurgePipeline(
      buildOptions(fixture, {
        componentFilesList: [fixture.componentFilePath, pagePath],
        compatCallers: SVELTE_I18N_CALLERS,
      })
    );

    expect(readDictionary(fixture.dictionariesDir).content).toEqual({
      title: translationNode('Title'),
      unusedField: translationNode('Unused'),
    });
  });

  it('keeps the fields a Vue template reads, even when a script reads others', () => {
    const fixture = createProjectFixture();
    const pagePath = join(fixture.baseDir, 'Page.vue');

    writeFileSync(
      pagePath,
      `<script setup>
        import { useIntlayer } from 'vue-intlayer';
        const content = useIntlayer('about');
      </script>
      <template><p>{{ content.unusedField }}</p></template>`,
      'utf-8'
    );

    runIntlayerPurgePipeline(
      buildOptions(fixture, {
        componentFilesList: [fixture.componentFilePath, pagePath],
      })
    );

    expect(readDictionary(fixture.dictionariesDir).content).toEqual({
      title: translationNode('Title'),
      unusedField: translationNode('Unused'),
    });
  });
});

describe('runIntlayerPurgePipeline with dynamic dictionaries', () => {
  /** Writes a JSON file, creating its directory. */
  const writeJson = (filePath: string, value: unknown): void => {
    mkdirSync(join(filePath, '..'), { recursive: true });
    writeFileSync(filePath, JSON.stringify(value), 'utf-8');
  };

  /** Reads a per-locale chunk back from the dynamic `json/` directory. */
  const readChunk = (
    fixture: ReturnType<typeof createProjectFixture>,
    ...segments: string[]
  ): Record<string, unknown> =>
    JSON.parse(
      readFileSync(
        join(fixture.dynamicDictionariesDir, 'json', ...segments),
        'utf-8'
      )
    ) as Record<string, unknown>;

  it('purges and renames the per-locale chunks of plain dictionaries and variants', () => {
    const fixture = createProjectFixture();

    writeJson(join(fixture.dictionariesDir, 'hero.json'), {
      key: 'hero',
      qualifierTypes: ['variant'],
      content: {
        default: {
          $t: {
            en: { cta: 'Start', headline: 'Default', unused: 'x' },
          },
        },
        promo: {
          $t: { en: { cta: 'Start', headline: 'Promo', unused: 'x' } },
        },
      },
    });
    writeJson(
      join(fixture.dynamicDictionariesDir, 'json', 'about', 'en.json'),
      {
        key: 'about',
        content: { title: 'Title', unusedField: 'Unused' },
        filePath: 'src/about.content.ts',
        locale: 'en',
      }
    );
    writeJson(
      join(fixture.dynamicDictionariesDir, 'json', 'hero', 'promo', 'en.json'),
      {
        key: 'hero',
        content: { cta: 'Start', headline: 'Promo', unused: 'x' },
        variant: 'promo',
        locale: 'en',
      }
    );

    writeFileSync(
      fixture.componentFilePath,
      `
        import { useIntlayer } from 'react-intlayer';

        export const Component = () => {
          const { title } = useIntlayer('about');
          const hero = useIntlayer('hero', { variant: 'promo' });
          return [title, hero.headline, hero.cta];
        };
      `,
      'utf-8'
    );

    runIntlayerPurgePipeline(
      buildOptions(fixture, {
        dictionaryKeyToImportModeMap: { about: 'dynamic', hero: 'dynamic' },
      })
    );

    expect(readChunk(fixture, 'about', 'en.json')).toEqual({
      key: 'about',
      content: { a: 'Title' },
      locale: 'en',
    });

    // Entry fields of the group, sorted: cta → a, headline → b, unused → c
    expect(readChunk(fixture, 'hero', 'promo', 'en.json')).toEqual({
      key: 'hero',
      content: { a: 'Start', b: 'Promo' },
      locale: 'en',
    });
  });
  it('keeps every item field of a collection read as a list', () => {
    const fixture = createProjectFixture();
    const faqItem = (question: string) => ({
      $t: { en: { answer: 'Answer', question, unused: 'x' } },
    });

    writeJson(join(fixture.dictionariesDir, 'faq.json'), {
      key: 'faq',
      qualifierTypes: ['item'],
      content: { '1': faqItem('Q1'), '2': faqItem('Q2') },
    });
    writeJson(
      join(fixture.dynamicDictionariesDir, 'json', 'faq', '1', 'en.json'),
      {
        key: 'faq',
        content: { answer: 'Answer', question: 'Q1', unused: 'x' },
        item: 1,
        locale: 'en',
      }
    );

    writeFileSync(
      fixture.componentFilePath,
      `
        import { useIntlayer } from 'react-intlayer';

        export const List = () => {
          const items = useIntlayer('faq');
          return <ul>{items.map((item) => <li>{item.question}</li>)}</ul>;
        };

        export const Detail = () => {
          const item = useIntlayer('faq', { item: 2 });
          return item.answer;
        };
      `,
      'utf-8'
    );

    const pruneContext = runIntlayerPurgePipeline(
      buildOptions(fixture, {
        dictionaryKeyToImportModeMap: { faq: 'dynamic' },
        collectionDictionaryKeys: new Set(['faq']),
      })
    );

    expect(pruneContext.dictionaryKeyToFieldUsageMap.get('faq')).toBe('all');
    expect(readChunk(fixture, 'faq', '1', 'en.json').content).toEqual({
      answer: 'Answer',
      question: 'Q1',
      unused: 'x',
    });
  });
});
