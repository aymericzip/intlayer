import { expect, test, mock, afterEach, beforeEach } from 'bun:test';
import { mkdtempSync, rmSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { getConfiguration } from '@intlayer/config/node';
import type { Dictionary } from '@intlayer/types/dictionary';

const defaults = getConfiguration();
const configuration = {
  ...defaults,
  system: { ...defaults.system },
  internationalization: { ...defaults.internationalization },
};
configuration.internationalization.locales = ['en', 'fr', 'es'];
configuration.internationalization.defaultLocale = 'en';

const translation = (en: string, fr: string, es: string) => ({
  nodeType: 'translation' as const,
  translation: { en, fr, es },
});
const title = translation('Welcome', 'Bienvenue', 'Bienvenido');
const dictionary: Dictionary = {
  key: 'home',
  localId: 'home::local::home.content.ts',
  filePath: 'home.content.ts',
  fill: true,
  location: 'local',
  content: { title, footer: translation('Bye', 'Salut', 'Adiós') },
};
let failWrite = false;
let declarations = [dictionary];
const requests: string[][] = [];
const writes: Dictionary[] = [];
mock.module('@intlayer/config/node', () => ({
  getConfiguration: () => configuration,
}));
mock.module('@intlayer/dictionaries-entry', () => ({
  getDictionaries: () => ({ home: dictionary }),
}));
mock.module('@intlayer/dictionaries-entry/unmerged', () => ({
  getUnmergedDictionaries: () => ({ home: declarations }),
}));
mock.module('@intlayer/engine/build', () => ({
  loadContentDeclarations: async () => declarations,
  prepareIntlayer: async () => {},
  writeContentDeclaration: async (output: Dictionary) => {
    if (failWrite) throw new Error('write failed');
    writes.push(output);
  },
}));
mock.module('../getTargetDictionary', () => ({
  ensureArray: (values: string[]) => values,
  getTargetUnmergedDictionaries: async () => declarations,
}));
mock.module('../utils/checkAccess', () => ({
  getAuthenticatedAPI: async () => ({}),
}));
mock.module('../utils/setupAI', () => ({
  setupAI: async () => ({
    hasAIAccess: true,
    aiConfig: {},
    aiClient: {
      translateJSON: async ({
        entryFileContent,
        outputLocale,
      }: {
        entryFileContent: Record<string, string>;
        outputLocale: string;
      }) => {
        requests.push(Object.values(entryFileContent));
        return {
          fileContent: Object.fromEntries(
            Object.entries(entryFileContent).map(([key, value]) => [
              key,
              `${outputLocale} ${value}`,
            ])
          ),
        };
      },
    },
  }),
}));
const { fill } = await import('./fill');

const options = {
  build: false,
  trackChanges: true,
  skipMetadata: true,
  componentContext: false,
};
const journalPath = () =>
  join(configuration.system.baseDir, 'intlayer.journal.json');
beforeEach(() => {
  configuration.system.baseDir = mkdtempSync(join(tmpdir(), 'intlayer-fill-'));
  title.translation.en = 'Welcome';
  declarations = [dictionary];
  failWrite = false;
  requests.length = 0;
  writes.length = 0;
});
afterEach(() => {
  rmSync(configuration.system.baseDir, { recursive: true, force: true });
});

test('refreshes only the changed string for each selected locale', async () => {
  expect(await fill(options)).toMatchObject({ taskCount: 0 });
  expect(readFileSync(journalPath(), 'utf8')).not.toContain('Welcome');
  title.translation.en = 'Welcome back';
  expect(await fill({ ...options, outputLocales: ['fr'] })).toMatchObject({
    writtenCount: 1,
  });
  expect(requests).toEqual([['Welcome back']]);
  expect(writes[0]?.content).toMatchObject({
    title: {
      translation: {
        en: 'Welcome back',
        fr: 'fr Welcome back',
        es: 'Bienvenido',
      },
    },
    footer: { translation: { fr: 'Salut' } },
  });
  expect(await fill({ ...options, outputLocales: ['fr'] })).toMatchObject({
    taskCount: 0,
  });
  expect(await fill(options)).toMatchObject({ writtenCount: 1 });
  expect(requests).toEqual([['Welcome back'], ['Welcome back']]);
});

test('ordinary fill does not create or advance the journal', async () => {
  const ordinary = { ...options, trackChanges: false };
  await fill(ordinary);
  expect(existsSync(journalPath())).toBe(false);
  await fill(options);
  title.translation.en = 'Edited';
  expect(await fill(ordinary)).toMatchObject({ taskCount: 0 });
  expect(await fill(options)).toMatchObject({ writtenCount: 1 });
});

test('retries a failed write from the previous baseline', async () => {
  await fill(options);
  title.translation.en = 'Retry';
  failWrite = true;
  await expect(fill(options)).rejects.toThrow('write failed');
  failWrite = false;
  expect(await fill(options)).toMatchObject({ writtenCount: 1 });
});

test('preserves nested array siblings and placeholders in per-locale files', async () => {
  const source = { menu: ['Home', 'Hello {name}'] };
  declarations = [
    {
      ...dictionary,
      locale: 'en',
      filePath: 'en.content.json',
      localId: 'home::local::en.content.json',
      content: source,
      fill: './{{locale}}.content.json',
    },
    {
      ...dictionary,
      locale: 'fr',
      filePath: 'fr.content.json',
      localId: 'home::local::fr.content.json',
      content: { menu: ['Accueil', 'Bonjour {name}'] },
      filled: true,
    },
  ];
  const french = { ...options, outputLocales: ['fr' as const] };
  await fill(french);
  source.menu[1] = 'Hi {username}';
  expect(await fill(french)).toMatchObject({ writtenCount: 1 });
  expect(requests).toEqual([['Hi <1>']]);
  expect(JSON.stringify(writes[0]?.content)).toContain('Accueil');
  expect(JSON.stringify(writes[0]?.content)).toContain('fr Hi {username}');
});

test('fills a missing translation alongside a changed one', async () => {
  const french = { ...options, outputLocales: ['fr' as const] };
  await fill(french);
  title.translation.en = 'Edited';
  declarations = [
    {
      ...dictionary,
      content: {
        title,
        extra: { nodeType: 'translation', translation: { en: 'Extra' } },
      },
    },
  ];
  expect(await fill(french)).toMatchObject({ writtenCount: 1 });
  expect(requests.flat().sort()).toEqual(['Edited', 'Extra']);
  expect(writes[0]?.content).toMatchObject({
    title: { translation: { fr: 'fr Edited' } },
    extra: { translation: { fr: 'fr Extra' } },
  });
});
