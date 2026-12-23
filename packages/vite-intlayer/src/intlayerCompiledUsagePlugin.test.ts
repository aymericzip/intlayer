// @vitest-environment node

import { afterAll, beforeEach, describe, expect, it, vi } from 'bun:test';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  createPruneContext,
  type PruneContext,
  renameFieldsInCode,
} from '@intlayer/babel';
import { normalizePath } from '@intlayer/config/utils';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary } from '@intlayer/types/dictionary';
import type { Plugin } from 'vite';
import {
  collectQuotedLiterals,
  intlayerCompiledUsage,
  readCompilerDeclarations,
  registerCompilerDictionaryOwners,
  settleCompilerDictionaryUsage,
} from './intlayerCompiledUsagePlugin';
import { intlayerMinify } from './intlayerMinifyPlugin';
import { intlayerPrune } from './intlayerPrunePlugin';

vi.mock('@intlayer/entry', () => ({
  getDictionaries: () => ({}),
}));

const BASE_DIR = normalizePath(
  mkdtempSync(join(tmpdir(), 'intlayer-compiled-usage-'))
);
const DICTIONARIES_DIR = `${BASE_DIR}/.intlayer/dictionary`;
const DYNAMIC_DICTIONARIES_DIR = `${BASE_DIR}/.intlayer/dynamic_dictionary`;
const FETCH_DICTIONARIES_DIR = `${BASE_DIR}/.intlayer/fetch_dictionary`;

const OWNER_PATH = `${BASE_DIR}/src/Welcome.tsx`;
const OTHER_PATH = `${BASE_DIR}/src/Other.tsx`;
const DICTIONARY_KEY = 'welcome';
const DYNAMIC_JSON_PATH = `${DYNAMIC_DICTIONARIES_DIR}/json/${DICTIONARY_KEY}/en.json`;

/** The per-locale dictionary the compiler wrote for `Welcome.tsx`. */
const localeDictionary = {
  key: DICTIONARY_KEY,
  content: {
    welcomeToTheApp: 'Welcome to the app',
    signInToContinue: 'Sign in to continue',
    staleField: 'No longer rendered',
  },
};

/** `Welcome.tsx` as the compiler hands it on: the hook only exists here. */
const compiledOwnerCode = `
import { useIntlayer } from 'react-intlayer';

export const Welcome = () => {
  const content = useIntlayer('welcome');
  return (
    <section>
      <h1>{content.welcomeToTheApp}</h1>
      <p title={content.signInToContinue.value}>{content.signInToContinue}</p>
    </section>
  );
};
`;

const config = {
  build: { optimize: true, purge: true, minify: true },
  compiler: {
    enabled: true,
    output: () => '/locales/{{locale}}/x.content.json',
    saveComponents: false,
  },
  dictionary: { importMode: 'dynamic' },
  editor: { enabled: false },
  liveContent: { enabled: false },
  log: { mode: 'disabled' },
  system: {
    baseDir: BASE_DIR,
    dictionariesDir: DICTIONARIES_DIR,
    dynamicDictionariesDir: DYNAMIC_DICTIONARIES_DIR,
    fetchDictionariesDir: FETCH_DICTIONARIES_DIR,
  },
} as unknown as IntlayerConfig;

/** Declarations as `.intlayer/unmerged_dictionary` holds them. */
const declarationsOwnedBy = (
  ...componentFilePaths: string[]
): Record<string, Dictionary[]> => ({
  [DICTIONARY_KEY]: componentFilePaths.map(
    (componentFilePath) =>
      ({
        key: DICTIONARY_KEY,
        content: {},
        componentFilePath,
      }) as Dictionary
  ),
});

type TransformHook = (
  this: unknown,
  code: string,
  moduleId: string
) => Promise<{ code: string } | null>;

/** Reads a `transform` hook, declared as a function or with a `filter`. */
const getTransformHandler = (plugin: Plugin): TransformHook => {
  const transform = plugin.transform as unknown as
    | TransformHook
    | { handler: TransformHook };

  return typeof transform === 'function' ? transform : transform.handler;
};

/** Runs a plugin's `transform` hook with an optional plugin context. */
const runTransform = (
  plugin: Plugin,
  code: string,
  moduleId: string,
  pluginContext?: unknown
) => getTransformHandler(plugin).call(pluginContext, code, moduleId);

/** Narrows the first plugin of a plugin list to its object form. */
const firstPluginOf = (plugins: unknown[]): Plugin => plugins[0] as Plugin;

describe('dictionaries extracted in memory by the compiler', () => {
  let pruneContext: PruneContext;

  beforeEach(() => {
    rmSync(`${BASE_DIR}/.intlayer`, { recursive: true, force: true });
    mkdirSync(`${BASE_DIR}/src`, { recursive: true });
    mkdirSync(join(DYNAMIC_DICTIONARIES_DIR, 'json', DICTIONARY_KEY), {
      recursive: true,
    });
    mkdirSync(join(DYNAMIC_DICTIONARIES_DIR, DICTIONARY_KEY), {
      recursive: true,
    });
    // On disk the component holds plain text: no `useIntlayer` to scan.
    writeFileSync(OWNER_PATH, 'export const Welcome = () => null;');
    writeFileSync(OTHER_PATH, 'export const Other = () => null;');
    writeFileSync(DYNAMIC_JSON_PATH, JSON.stringify(localeDictionary));
    writeFileSync(
      join(DYNAMIC_DICTIONARIES_DIR, DICTIONARY_KEY, 'en.json'),
      JSON.stringify(localeDictionary)
    );

    pruneContext = createPruneContext();
  });

  afterAll(() => {
    rmSync(BASE_DIR, { recursive: true, force: true });
  });

  it('collects the quoted literals that may name a dictionary', () => {
    expect(
      collectQuotedLiterals(`useIntlayer("welcome"); t('a.b'); \`x y\``)
    ).toEqual(new Set(['welcome', 'a.b']));
  });

  it('lets a single-owner dictionary be renamed', () => {
    registerCompilerDictionaryOwners(
      pruneContext,
      declarationsOwnedBy('src/Welcome.tsx'),
      new Map(),
      BASE_DIR
    );

    expect(
      pruneContext.compilerDictionaryUsage.ownersByDictionaryKey.get(
        DICTIONARY_KEY
      )
    ).toEqual(new Set([OWNER_PATH]));
    expect(
      pruneContext.dictionariesSkippingFieldRename.has(DICTIONARY_KEY)
    ).toBe(false);
  });

  it('keeps the names when another source or a second owner reads the key', () => {
    registerCompilerDictionaryOwners(
      pruneContext,
      declarationsOwnedBy('src/Welcome.tsx'),
      new Map([[OTHER_PATH, new Set([DICTIONARY_KEY])]]),
      BASE_DIR
    );
    expect(
      pruneContext.dictionariesSkippingFieldRename.has(DICTIONARY_KEY)
    ).toBe(true);

    const twoOwnersContext = createPruneContext();
    registerCompilerDictionaryOwners(
      twoOwnersContext,
      declarationsOwnedBy('src/Welcome.tsx', 'src/Other.tsx'),
      new Map(),
      BASE_DIR
    );
    expect(
      twoOwnersContext.dictionariesSkippingFieldRename.has(DICTIONARY_KEY)
    ).toBe(true);
  });

  it('keeps every field of a dictionary owned by an SFC', () => {
    writeFileSync(`${BASE_DIR}/src/Welcome.vue`, '<template />');
    registerCompilerDictionaryOwners(
      pruneContext,
      declarationsOwnedBy('src/Welcome.vue'),
      new Map(),
      BASE_DIR
    );

    expect(pruneContext.dictionaryKeyToFieldUsageMap.get(DICTIONARY_KEY)).toBe(
      'all'
    );
  });

  it('ignores an owner that no longer exists', () => {
    registerCompilerDictionaryOwners(
      pruneContext,
      declarationsOwnedBy('src/Deleted.tsx'),
      new Map(),
      BASE_DIR
    );

    expect(
      pruneContext.compilerDictionaryUsage.ownersByDictionaryKey.has(
        DICTIONARY_KEY
      )
    ).toBe(false);
  });

  it('purges and renames the JSON from the compiled owner', async () => {
    registerCompilerDictionaryOwners(
      pruneContext,
      declarationsOwnedBy('src/Welcome.tsx'),
      new Map(),
      BASE_DIR
    );

    const analyzer = intlayerCompiledUsage(config, pruneContext);
    expect(
      (
        analyzer.apply as (config: unknown, env: { command: string }) => boolean
      )({}, { command: 'build' })
    ).toBe(true);

    await runTransform(analyzer, compiledOwnerCode, OWNER_PATH);

    expect(
      pruneContext.dictionaryKeyToFieldUsageMap.get(DICTIONARY_KEY)
    ).toEqual(new Set(['welcomeToTheApp', 'signInToContinue']));
    // Sorted over every field, so each locale and consumer agree.
    expect(
      [
        ...(pruneContext.dictionaryKeyToFieldRenameMap.get(DICTIONARY_KEY) ??
          new Map()),
      ].map(([fieldName, entry]) => [fieldName, entry.shortName])
    ).toEqual([
      ['signInToContinue', 'a'],
      ['staleField', 'b'],
      ['welcomeToTheApp', 'c'],
    ]);

    const pruned = await runTransform(
      firstPluginOf(intlayerPrune(config, pruneContext)),
      JSON.stringify(localeDictionary),
      DYNAMIC_JSON_PATH
    );
    const minified = await runTransform(
      firstPluginOf(intlayerMinify(config, pruneContext)),
      pruned?.code ?? '',
      DYNAMIC_JSON_PATH
    );

    expect(JSON.parse(minified?.code ?? '')).toEqual({
      key: DICTIONARY_KEY,
      content: { a: 'Sign in to continue', c: 'Welcome to the app' },
    });

    // The optimize pass renames the compiled accesses with the same map.
    const renamedCode = await renameFieldsInCode(
      compiledOwnerCode,
      OWNER_PATH,
      pruneContext
    );
    expect(renamedCode).toContain('content.c');
    expect(renamedCode).toContain('content.a.value');
    expect(renamedCode).not.toContain('welcomeToTheApp');
  });

  it('keeps the field names with live content, whose payload is not renamed', async () => {
    const liveConfig: IntlayerConfig = {
      ...config,
      liveContent: { ...config.liveContent, enabled: true },
    };

    registerCompilerDictionaryOwners(
      pruneContext,
      declarationsOwnedBy('src/Welcome.tsx'),
      new Map(),
      BASE_DIR
    );

    await runTransform(
      intlayerCompiledUsage(liveConfig, pruneContext),
      compiledOwnerCode,
      OWNER_PATH
    );
    const minified = await runTransform(
      firstPluginOf(intlayerMinify(liveConfig, pruneContext)),
      JSON.stringify(localeDictionary),
      DYNAMIC_JSON_PATH
    );

    expect(pruneContext.dictionaryKeyToFieldRenameMap.size).toBe(0);
    expect(JSON.parse(minified?.code ?? '').content).toEqual(
      localeDictionary.content
    );
  });

  it('loads an owner the JSON was reached before', async () => {
    registerCompilerDictionaryOwners(
      pruneContext,
      declarationsOwnedBy('src/Welcome.tsx'),
      new Map(),
      BASE_DIR
    );
    const analyzer = intlayerCompiledUsage(config, pruneContext);

    const load = vi.fn(async ({ id }: { id: string }) =>
      runTransform(analyzer, compiledOwnerCode, id)
    );

    await settleCompilerDictionaryUsage({ load }, pruneContext, DICTIONARY_KEY);

    expect(load).toHaveBeenCalledWith({ id: OWNER_PATH });
    expect(pruneContext.dictionaryKeyToFieldRenameMap.has(DICTIONARY_KEY)).toBe(
      true
    );
  });

  it('keeps every field when an owner cannot be analysed first', async () => {
    registerCompilerDictionaryOwners(
      pruneContext,
      declarationsOwnedBy('src/Welcome.tsx'),
      new Map(),
      BASE_DIR
    );

    // No `this.load`: the decision is frozen without the owner.
    await settleCompilerDictionaryUsage(
      undefined,
      pruneContext,
      DICTIONARY_KEY
    );

    // A late analysis must not add a rename map the JSON no longer follows.
    await runTransform(
      intlayerCompiledUsage(config, pruneContext),
      compiledOwnerCode,
      OWNER_PATH
    );

    expect(pruneContext.dictionaryKeyToFieldUsageMap.get(DICTIONARY_KEY)).toBe(
      'all'
    );
    expect(pruneContext.dictionaryKeyToFieldRenameMap.has(DICTIONARY_KEY)).toBe(
      false
    );

    const pruned = await runTransform(
      firstPluginOf(intlayerPrune(config, pruneContext)),
      JSON.stringify(localeDictionary),
      DYNAMIC_JSON_PATH
    );
    expect(pruned).toBeNull();
  });

  it('keeps the names of a dictionary read through getIntlayer in a component', async () => {
    registerCompilerDictionaryOwners(
      pruneContext,
      declarationsOwnedBy('src/Welcome.tsx'),
      new Map(),
      BASE_DIR
    );

    // React Compiler would memoize this call, hiding it from the rename pass.
    await runTransform(
      intlayerCompiledUsage(config, pruneContext),
      compiledOwnerCode
        .replace(
          "import { useIntlayer } from 'react-intlayer';",
          "import { getIntlayer } from 'intlayer';"
        )
        .replace("useIntlayer('welcome')", "getIntlayer('welcome')"),
      OWNER_PATH
    );

    expect(pruneContext.dictionaryKeyToFieldRenameMap.has(DICTIONARY_KEY)).toBe(
      false
    );
    expect(
      pruneContext.compilerDictionaryUsage.renameVetoReasons.get(DICTIONARY_KEY)
    ).toBe('plain-call-in-component');
    // Pruning is unaffected.
    expect(
      pruneContext.dictionaryKeyToFieldUsageMap.get(DICTIONARY_KEY)
    ).toEqual(new Set(['welcomeToTheApp', 'signInToContinue']));
  });

  it('renames a dictionary read through getIntlayer outside components', async () => {
    registerCompilerDictionaryOwners(
      pruneContext,
      declarationsOwnedBy('src/Welcome.tsx'),
      new Map(),
      BASE_DIR
    );

    await runTransform(
      intlayerCompiledUsage(config, pruneContext),
      `import { getIntlayer } from 'intlayer';
const content = getIntlayer('welcome');
export const labels = [content.welcomeToTheApp, content.signInToContinue];`,
      OWNER_PATH
    );

    expect(pruneContext.dictionaryKeyToFieldRenameMap.has(DICTIONARY_KEY)).toBe(
      true
    );
  });

  it('reads owners from merged dictionaries when no unmerged ones exist', () => {
    mkdirSync(DICTIONARIES_DIR, { recursive: true });
    writeFileSync(
      `${DICTIONARIES_DIR}/${DICTIONARY_KEY}.json`,
      JSON.stringify({
        key: DICTIONARY_KEY,
        content: {},
        componentFilePath: 'src/Welcome.tsx',
      })
    );

    const declarations = readCompilerDeclarations({
      ...config,
      system: {
        ...config.system,
        unmergedDictionariesDir: `${BASE_DIR}/.intlayer/unmerged_dictionary`,
      },
    } as IntlayerConfig);

    expect(declarations[DICTIONARY_KEY]?.[0]?.componentFilePath).toBe(
      'src/Welcome.tsx'
    );
  });

  it('leaves hand-written dictionaries to the disk scan', async () => {
    registerCompilerDictionaryOwners(
      pruneContext,
      declarationsOwnedBy('src/Welcome.tsx'),
      new Map(),
      BASE_DIR
    );
    pruneContext.dictionaryKeyToFieldUsageMap.set('common', new Set(['ok']));

    await runTransform(
      intlayerCompiledUsage(config, pruneContext),
      `${compiledOwnerCode}\nexport const Extra = () => { const common = useIntlayer('common'); return common.cancel; };`,
      OWNER_PATH
    );

    expect(pruneContext.dictionaryKeyToFieldUsageMap.get('common')).toEqual(
      new Set(['ok'])
    );
  });
});
