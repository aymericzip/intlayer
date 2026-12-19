import { describe, expect, it } from 'bun:test';
import { decode } from '@jridgewell/sourcemap-codec';
import MagicString from 'magic-string';
import { parseSync } from 'vite';
import {
  applyTextEdits,
  collectFacadeRedirectEdits,
  type DictionaryFacadeRedirect,
  type FacadeCandidateChunk,
  readDictionaryFacade,
  shiftSourceMapMappings,
} from './dictionaryFacades';

/** Parses a JavaScript module into its ESTree `Program`. */
const parseProgram = (code: string) => parseSync('module.js', code).program;

const DYNAMIC_DIR = '/app/.intlayer/dynamic_dictionary';
const isDictionaryModule = (moduleId: string) =>
  moduleId.startsWith(`${DYNAMIC_DIR}/json/`);

const facadeChunk: FacadeCandidateChunk = {
  fileName: 'assets/en-a1.js',
  moduleIds: [],
  facadeModuleId: `${DYNAMIC_DIR}/json/header/en.json`,
};

const read = (code: string, chunk = facadeChunk) =>
  readDictionaryFacade(chunk, parseProgram(code), isDictionaryModule);

describe('readDictionaryFacade', () => {
  it('reads a direct re-export', () => {
    expect(
      read('export { n as default } from "./intlayer-main-en.js";')
    ).toEqual({
      facadeFileName: 'assets/en-a1.js',
      targetFileName: 'assets/intlayer-main-en.js',
      exportName: 'n',
    });
  });

  it('reads an import re-exported as default', () => {
    expect(
      read(
        'import { a as localId, n as en_default } from "./intlayer-main-en.js";\nexport { en_default as default };'
      )?.exportName
    ).toBe('n');
  });

  it('reads the minified form', () => {
    expect(
      read('import{n as e}from"./intlayer-main-en.js";export{e as default};')
        ?.exportName
    ).toBe('n');
  });

  it('preserves facades with named exports alongside the default', () => {
    expect(
      read('export { n as default, t as title } from "./group.js";')
    ).toBeNull();
    expect(
      read('import {n,t} from "./group.js"; export {n as default,t};')
    ).toBeNull();
  });

  it('ignores a chunk holding modules of its own', () => {
    expect(
      read('export { n as default } from "./intlayer-main-en.js";', {
        ...facadeChunk,
        moduleIds: [`${DYNAMIC_DIR}/json/header/en.json`],
      })
    ).toBeNull();
  });

  it('ignores the facade of a module that is not a dictionary', () => {
    expect(
      read('export { n as default } from "./vendor.js";', {
        ...facadeChunk,
        facadeModuleId: '/app/src/Page.tsx',
      })
    ).toBeNull();
  });

  it('ignores a facade with side effects', () => {
    expect(
      read(
        'import "./polyfill.js";\nexport { n as default } from "./intlayer-main-en.js";'
      )
    ).toBeNull();
  });
});

const redirects = new Map<string, DictionaryFacadeRedirect>([
  [
    'assets/en-a1.js',
    {
      facadeFileName: 'assets/en-a1.js',
      targetFileName: 'assets/intlayer-main-en.js',
      exportName: 'n',
    },
  ],
]);

const redirect = (code: string, importerFileName = 'assets/Page.js') =>
  applyTextEdits(
    code,
    collectFacadeRedirectEdits(
      code,
      importerFileName,
      redirects,
      parseProgram(code)
    )
  );

describe('collectFacadeRedirectEdits', () => {
  it('points an import() at the grouped chunk export', () => {
    expect(
      redirect('load(() => import("./en-a1.js").then((m) => m.default));')
    ).toBe(
      'load(() => import("./intlayer-main-en.js").then((m) => ({ default: m.n })).then((m) => m.default));'
    );
  });

  it('handles template literals in minified output', () => {
    expect(redirect('x=()=>import(`./en-a1.js`)')).toBe(
      'x=()=>import("./intlayer-main-en.js").then((m) => ({ default: m.n }))'
    );
  });

  it('rewrites preload lists naming the facade', () => {
    expect(
      redirect(
        'const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/en-a1.js", "assets/intlayer-main-en.js"])))=>i.map(i=>d[i]);'
      )
    ).toBe(
      'const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/intlayer-main-en.js", "assets/intlayer-main-en.js"])))=>i.map(i=>d[i]);'
    );
  });

  it('resolves relative specifiers from the importing chunk', () => {
    expect(redirect('import("../assets/en-a1.js")', 'nested/entry.js')).toBe(
      'import("../assets/intlayer-main-en.js").then((m) => ({ default: m.n }))'
    );
  });

  it('leaves other literals alone', () => {
    const code =
      'import("./en-b2.js"); const deps = ["./en-a1.js"]; import dict from "./en-a1.js"; export { default } from "./en-a1.js";';

    expect(redirect(code)).toBe(code);
  });
});

describe('shiftSourceMapMappings', () => {
  it('keeps mappings after an edit on the same line', () => {
    const code = 'a(import("./en-a1.js"));b();\nc();';
    const magicString = new MagicString(code);
    const mappings = magicString.generateMap({ hires: true }).mappings;
    const edits = collectFacadeRedirectEdits(
      code,
      'assets/Page.js',
      redirects,
      parseProgram(code)
    );

    const editedCode = applyTextEdits(code, edits);
    const shifted = decode(shiftSourceMapMappings(mappings, code, edits));

    // `b` keeps pointing at its original column.
    const bColumn = editedCode.indexOf('b()');
    const bSegment = shifted[0]!.find((segment) => segment[0] === bColumn);
    expect(bSegment?.[3]).toBe(code.indexOf('b()'));

    // The next line is untouched.
    expect(shifted[1]).toEqual(decode(mappings)[1]);
  });
});
