import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { AIConfig } from '@intlayer/ai';
import type { Locale } from '@intlayer/types/allLocales';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary, LocalDictionaryId } from '@intlayer/types/dictionary';
import type { AIClient } from '../utils/setupAI';

let declarations: Record<string, Dictionary[]> = {};

vi.mock('@intlayer/entry/unmerged', () => ({
  getUnmergedDictionaries: () => declarations,
}));
vi.mock('../utils/checkAccess', () => ({
  getAuthenticatedAPI: async () => ({}),
}));

const { createFillState } = await import('./fillState');
const { translateDictionary } = await import('./translateDictionary');

const EN = 'en' as Locale;
const FR = 'fr' as Locale;

let configuration: IntlayerConfig;

const translate = (texts: Record<string, string>) => ({ $t: texts });

const declare = (
  key: string,
  content: unknown,
  fields: Partial<Dictionary> = {}
): Dictionary => {
  const filePath = fields.filePath ?? `src/${key}.content.ts`;
  const dictionary = {
    key,
    title: key,
    description: key,
    tags: [],
    filePath,
    localId: `${key}::local::${filePath}`,
    location: 'local',
    content,
    ...fields,
  } as unknown as Dictionary;

  declarations[key] = [...(declarations[key] ?? []), dictionary];

  return dictionary;
};

/** Texts sent to the AI, which answers with `[text]`. */
let sentTexts: string[] = [];

const aiClient = {
  translateJSON: async ({
    entryFileContent,
  }: {
    entryFileContent: Record<string, string>;
  }) => {
    sentTexts.push(...Object.values(entryFileContent));

    return {
      fileContent: Object.fromEntries(
        Object.entries(entryFileContent).map(([index, text]) => [
          index,
          `[${text}]`,
        ])
      ),
    };
  },
} as unknown as AIClient;

/** Fills a dictionary in French, as the `fill` command does. */
const runFill = async (dictionary: Dictionary) => {
  const state = await createFillState([dictionary], EN, configuration, {
    hasJournal: true,
    hasMemory: true,
  });
  const localId = dictionary.localId as LocalDictionaryId;
  const result = await translateDictionary(
    {
      dictionaryKey: dictionary.key,
      dictionaryLocalId: localId,
      sourceLocale: EN,
      targetLocales: [FR],
      dictionaryPreset: '',
      dictionaryFilePath: dictionary.filePath!,
      stalePaths: state.stalePathsByDictionary.get(localId),
    },
    configuration,
    {
      mode: 'complete',
      fillMetadata: false,
      includeComponentContext: false,
      aiClient,
      aiConfig: {} as AIConfig,
      memory: state.memory,
    }
  );

  state.markFilled(localId, result.dictionaryOutput!, [FR]);
  await state.writeJournal();

  return result;
};

beforeEach(() => {
  declarations = {};
  sentTexts = [];
  configuration = {
    system: { baseDir: mkdtempSync(join(tmpdir(), 'fill-state-')) },
    internationalization: { locales: [EN, FR], defaultLocale: EN },
    dictionary: {},
    log: { mode: 'disabled' },
  } as unknown as IntlayerConfig;
});

afterEach(() => {
  rmSync(configuration.system.baseDir, { recursive: true, force: true });
});

describe('fill of a multilingual dictionary', () => {
  it('only asks the AI for the texts the project does not know', async () => {
    declare('home', {
      projects: translate({ en: 'Projects', fr: 'Projets' }),
      greeting: translate({ en: 'Hi {{name}}', fr: 'Salut {{name}}' }),
    });
    const menu = declare('menu', {
      projects: translate({ en: 'Projects' }),
      greeting: translate({ en: 'Hi {{name}}' }),
      settings: translate({ en: 'Settings' }),
    });

    const { dictionaryOutput, textCounts } = await runFill(menu);

    expect(sentTexts).toEqual(['Settings']);
    expect(textCounts).toEqual({ translated: 1, refreshed: 0, reused: 2 });
    expect(dictionaryOutput?.content as unknown).toEqual({
      projects: translate({ en: 'Projects', fr: 'Projets' }),
      greeting: translate({ en: 'Hi {{name}}', fr: 'Salut {{name}}' }),
      settings: translate({ en: 'Settings', fr: '[Settings]' }),
    });
  });

  it('translates again a changed source, and nothing else', async () => {
    const getContent = (title: string, step: string) => ({
      hero: {
        title: translate({ en: title, fr: 'Bonjour' }),
        subtitle: translate({ en: 'Welcome', fr: 'Bienvenue' }),
      },
      steps: [
        translate({ en: 'Install', fr: 'Installer' }),
        translate({ en: step, fr: 'Lancer' }),
      ],
    });
    // The first fill only records the state of the texts
    await runFill(declare('home', getContent('Hello', 'Run')));
    expect(sentTexts).toEqual([]);

    declarations = {};
    const { dictionaryOutput, textCounts } = await runFill(
      declare('home', getContent('Hello you', 'Start'))
    );

    expect(sentTexts.toSorted()).toEqual(['Hello you', 'Start']);
    expect(textCounts).toEqual({ translated: 0, refreshed: 2, reused: 1 });
    expect(dictionaryOutput?.content as unknown).toEqual({
      hero: {
        title: translate({ en: 'Hello you', fr: '[Hello you]' }),
        subtitle: translate({ en: 'Welcome', fr: 'Bienvenue' }),
      },
      steps: [
        translate({ en: 'Install', fr: 'Installer' }),
        translate({ en: 'Start', fr: '[Start]' }),
      ],
    });
  });
});

describe('fill of message files', () => {
  it('translates again a changed source', async () => {
    const declareFiles = (title: string) => {
      declarations = {};
      declare(
        'home',
        { title: 'Bonjour', cta: 'Commencer' },
        { locale: FR, filePath: 'messages/fr.json' }
      );

      return declare(
        'home',
        { title, cta: 'Start' },
        { locale: EN, filePath: 'messages/en.json' }
      );
    };

    await runFill(declareFiles('Hello'));
    expect(sentTexts).toEqual([]);

    await runFill(declareFiles('Hello you'));
    expect(sentTexts).toEqual(['Hello you']);
  });

  it('never translates a translated file back to its source', async () => {
    const declareFiles = (title: string) => {
      declarations = {};
      declare(
        'home',
        { title: 'Hello' },
        { locale: EN, filePath: 'messages/en.json' }
      );

      return declare(
        'home',
        { title },
        { locale: FR, filePath: 'messages/fr.json' }
      );
    };
    const getStale = async (dictionary: Dictionary) => {
      const state = await createFillState([dictionary], EN, configuration, {
        hasJournal: true,
        hasMemory: true,
      });
      await state.writeJournal();

      return state.stalePathsByDictionary.size;
    };

    expect(await getStale(declareFiles('Bonjour'))).toBe(0);
    expect(await getStale(declareFiles('Salut'))).toBe(0);
  });
});
