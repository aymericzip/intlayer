import { afterAll, beforeAll, describe, expect, it } from 'bun:test';
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { runIntlayerPurgePipeline } from './babel-plugin-intlayer-purge';
import { renameFieldsInCode } from './transformers';

/**
 * Runs real code against the original dictionaries, then against the pruned and
 * renamed ones: both must read the same values, whatever the way the content is
 * consumed. A field dropped or renamed on one side only shows up as a missing
 * value.
 */

type DictionaryContents = Record<string, Record<string, unknown>>;

const DICTIONARIES: DictionaryContents = {
  app: {
    title: 'Title',
    subtitle: 'Subtitle',
    unused: 'Unused',
    // Same name as a generated alias
    a: 'Field a',
    0: 'Zero',
    hero: { title: 'Hero', body: 'Body', cta: { label: 'Go', href: '/go' } },
    // Other fields than `hero`, so that the nested aliases differ
    footer: { title: 'Footer', cta: { label: 'Stop', href: '/stop' } },
    items: [{ title: 'First' }, { title: 'Second' }],
  },
  other: { alpha: 'Alpha', title: 'Other', hero: { title: 'Other hero' } },
};

const IMPORTS = `import { useIntlayer } from 'react-intlayer';\n`;

/** Runs `code` and returns what it passed to `print`, or the error it threw. */
const evaluate = (code: string, dictionaries: DictionaryContents): string => {
  const printed: unknown[] = [];

  const useIntlayer = (dictionaryKey: string) => {
    const content = structuredClone(dictionaries[dictionaryKey] ?? {});
    Object.defineProperty(content, 'onChange', {
      value: (callback: (value: unknown) => void) => {
        callback(content);
        return content;
      },
    });
    return content;
  };

  const script = new Bun.Transpiler({ loader: 'tsx' })
    .transformSync(code)
    .replace(/^import .*$/gm, '');

  try {
    new Function('useIntlayer', 'print', script)(
      useIntlayer,
      (...values: unknown[]) => printed.push(values)
    );
  } catch (error) {
    printed.push(String(error));
  }

  return JSON.stringify(printed);
};

/** Values the `body` reads from the original and from the built dictionaries. */
const runRoundTrip = async (
  rootDirectory: string,
  body: string,
  minify: boolean
): Promise<{ original: string; built: string }> => {
  const baseDir = mkdtempSync(join(rootDirectory, 'case-'));
  const dictionariesDir = join(baseDir, 'dictionaries');
  const sourceFilePath = join(baseDir, 'source.tsx');
  const code = `${IMPORTS}${body}`;
  const readBuiltPath = (key: string): string =>
    join(dictionariesDir, `${key}.json`);

  mkdirSync(dictionariesDir);
  writeFileSync(sourceFilePath, code);
  for (const [key, content] of Object.entries(DICTIONARIES)) {
    writeFileSync(readBuiltPath(key), JSON.stringify({ key, content }));
  }

  const pruneContext = runIntlayerPurgePipeline({
    baseDir,
    purge: true,
    minify,
    optimize: true,
    editorEnabled: false,
    dictionariesDir,
    dynamicDictionariesDir: join(baseDir, 'dynamic_dictionaries'),
    componentFilesList: [sourceFilePath],
    dictionaryKeyToImportModeMap: {},
    logConfig: { log: { mode: 'disabled', prefix: '' } },
  });

  const builtCode = minify
    ? ((await renameFieldsInCode(code, sourceFilePath, pruneContext)) ?? code)
    : code;
  const builtDictionaries = Object.fromEntries(
    Object.keys(DICTIONARIES).map((key) => [
      key,
      JSON.parse(readFileSync(readBuiltPath(key), 'utf-8')).content,
    ])
  );

  return {
    original: evaluate(code, DICTIONARIES),
    built: evaluate(builtCode, builtDictionaries),
  };
};

const CASES: [name: string, body: string][] = [
  // Destructuring
  [
    'numeric destructuring key',
    `const { 0: zero, title } = useIntlayer('app'); print(zero, title);`,
  ],
  [
    'template literal as computed key',
    "const { [`title`]: name } = useIntlayer('app'); print(name);",
  ],
  [
    'nested rest element',
    `const { hero: { title, ...rest } } = useIntlayer('app'); print(title, rest.body);`,
  ],
  [
    'nested default value',
    `const { missing: { title } = { title: 'default' }, hero: { body } = {} } = useIntlayer('app'); print(title, body);`,
  ],
  [
    'destructuring assignment',
    `let title; const content = useIntlayer('app'); ({ title } = content.hero); print(title);`,
  ],
  [
    'parameter default',
    `const content = useIntlayer('app'); const read = ({ title } = content.hero) => title; print(read());`,
  ],
  [
    'array pattern',
    `const { items: [first] } = useIntlayer('app'); print(first.title);`,
  ],

  // Reassigned variables
  [
    'variable reassigned to another dictionary',
    `let content = useIntlayer('app'); print(content.title); content = useIntlayer('other'); print(content.title, content.hero.title);`,
  ],
  [
    'destructured variable reassigned',
    `let { hero } = useIntlayer('app'); print(hero.title); hero = { title: 'manual' }; print(hero.title);`,
  ],

  // Values escaping into arrays, objects and expressions
  [
    'fields mapped from an array',
    `const content = useIntlayer('app'); print([content.hero, content.footer].map((section) => section.title + section.cta.label));`,
  ],
  [
    'destructured fields mapped from an array',
    `const { hero, footer } = useIntlayer('app'); print([hero, footer].map((section) => section.title));`,
  ],
  [
    'inline field in an array',
    `print([useIntlayer('app').hero].map((section) => section.title));`,
  ],
  [
    'array of fields stored in a variable',
    `const content = useIntlayer('app'); const sections = [content.hero, content.footer]; print(sections[1].cta.label);`,
  ],
  [
    'dictionaries mapped from an array',
    `const app = useIntlayer('app'); const other = useIntlayer('other'); print([app, other].map((content) => content.hero.title));`,
  ],
  [
    'conditional and nullish fields',
    `const content = useIntlayer('app'); const section = content.missing ?? content.hero; print(section.title, (section ? content.hero : content.footer).cta.label);`,
  ],
  [
    'conditional dictionaries',
    `const content = Math.PI > 3 ? useIntlayer('app') : useIntlayer('other'); print(content.title);`,
  ],
  [
    'spread and object wrapping',
    `const content = useIntlayer('app'); print({ ...content.hero }.title, { hero: content.hero }.hero.body);`,
  ],
  [
    'content returned by a function',
    `const read = () => { const content = useIntlayer('app'); return content; }; print(read().title);`,
  ],
  [
    'in operator and key enumeration',
    `const content = useIntlayer('app'); print('title' in content.hero, Object.keys(content.footer), content.hero.title);`,
  ],

  // Runtime methods
  [
    'inline onChange callback',
    `useIntlayer('app').onChange(({ title, hero }) => print(title, hero.title)).onChange((content) => print(content.subtitle));`,
  ],
  [
    'named onChange callback',
    `const listener = (content) => print(content.title); const content = useIntlayer('app'); content.onChange(listener); print(content.a);`,
  ],
  [
    'hoisted onChange callback shared by two dictionaries',
    `function listener(content) { print(content.title); } useIntlayer('app').onChange(listener); useIntlayer('other').onChange(listener);`,
  ],
  [
    'unknown onChange callback',
    `const listeners = { log: (content) => print(content.title) }; const content = useIntlayer('app'); content.onChange(listeners.log); print(content.a);`,
  ],
  [
    'destructured onChange',
    `const { onChange, a } = useIntlayer('app'); onChange((content) => print(content.title)); print(a);`,
  ],

  // Keys
  [
    'dictionary key with a TypeScript cast',
    `print(useIntlayer('app' as const).title, useIntlayer('app').subtitle);`,
  ],
  [
    'field named like a generated alias',
    `const content = useIntlayer('app'); print(content.a, content.title, content?.hero?.cta?.['label']);`,
  ],
  [
    'accessor function',
    `const content = () => useIntlayer('app'); const { title, hero } = content(); print(title, hero.title, content().hero.body);`,
  ],
];

describe('content read through pruned and renamed dictionaries', () => {
  let rootDirectory: string;

  beforeAll(() => {
    rootDirectory = mkdtempSync(join(tmpdir(), 'intlayer-round-trip-'));
  });

  afterAll(() => {
    rmSync(rootDirectory, { recursive: true, force: true });
  });

  for (const [name, body] of CASES) {
    it(`reads the same values: ${name}`, async () => {
      for (const minify of [false, true]) {
        const { original, built } = await runRoundTrip(
          rootDirectory,
          body,
          minify
        );
        expect(built).toBe(original);
      }
    });
  }
});
