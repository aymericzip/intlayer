import { afterAll, describe, expect, it } from 'bun:test';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { loadExternalFile, loadExternalFileSync } from './loadExternalFile';
import { parseFileContent } from './parseFileContent';

type Exported = Record<string, unknown>;

describe('parseFileContent', () => {
  it('returns the default export, or module.exports without one', () => {
    expect(
      parseFileContent<Exported>('module.exports = { default: { a: 1 } };')
    ).toEqual({ a: 1 });
    expect(parseFileContent<Exported>('module.exports = { b: 2 };')).toEqual({
      b: 2,
    });
  });

  it('keeps top-level declarations local to each file', () => {
    parseFileContent(
      "const value = 1; var shared = 'first'; module.exports = { value };"
    );

    expect(
      parseFileContent<Exported>(
        'const value = 2; module.exports = { value, shared: typeof shared };'
      )
    ).toEqual({ value: 2, shared: 'undefined' });
  });

  it('does not write to the host globalThis', () => {
    parseFileContent(
      'globalThis.leakedFromContent = true; module.exports = { a: 1 };'
    );

    expect(
      (globalThis as { leakedFromContent?: boolean }).leakedFromContent
    ).toBeUndefined();
  });

  it('exposes the sandbox env as a binding and as a global', () => {
    expect(
      parseFileContent<Exported>(
        'module.exports = { binding: process.env.SANDBOX_VAR, global: globalThis.process.env.SANDBOX_VAR };',
        { additionalEnvVars: { SANDBOX_VAR: 'sandboxed' } }
      )
    ).toEqual({ binding: 'sandboxed', global: 'sandboxed' });
  });

  it("keeps exported functions bound to their file's values", () => {
    const fileContent = parseFileContent<{ readEnv: () => string }>(
      'module.exports = { readEnv: () => process.env.SANDBOX_VAR };',
      { additionalEnvVars: { SANDBOX_VAR: 'first-file' } }
    );

    parseFileContent('module.exports = { other: true };', {
      additionalEnvVars: { SANDBOX_VAR: 'second-file' },
    });

    expect(fileContent?.readEnv()).toBe('first-file');
  });

  it('applies mocks and aliases to require', () => {
    expect(
      parseFileContent<Exported>(
        "module.exports = { mocked: require('virtual-module').value, aliased: require('aliased-module').value };",
        {
          mocks: {
            'virtual-module': { value: 'mocked' },
            'real-module': { value: 'aliased' },
          },
          aliases: { 'aliased-module': 'real-module' },
        }
      )
    ).toEqual({ mocked: 'mocked', aliased: 'aliased' });
  });

  it('restores the outer globals after a nested evaluation', () => {
    const nestedModule = {
      get inner() {
        return parseFileContent<Exported>('module.exports = { inner: 1 };');
      },
    };

    expect(
      parseFileContent<Exported>(
        "const { inner } = require('nested'); module.exports = { inner, env: globalThis.process.env.OUTER_VAR };",
        {
          mocks: { nested: nestedModule },
          additionalEnvVars: { OUTER_VAR: 'outer' },
        }
      )
    ).toEqual({ inner: { inner: 1 }, env: 'outer' });
  });

  it('runs in strict mode with `this` bound to module.exports', () => {
    expect(() =>
      parseFileContent('undeclaredVariable = 1; module.exports = { a: 1 };')
    ).toThrow();
    expect(
      parseFileContent<Exported>(
        'module.exports.self = this === module.exports;'
      )
    ).toEqual({ self: true });
  });

  it('provides React for compiled JSX', () => {
    const fileContent = parseFileContent<{ element: { type: string } }>(
      "module.exports = { element: React.createElement('div', null, 'hi') };"
    );

    expect(fileContent?.element.type).toBe('div');
  });
});

describe('loadExternalFile', () => {
  const fixtureDirectory = mkdtempSync(join(tmpdir(), 'intlayer-parse-file-'));

  afterAll(() => {
    rmSync(fixtureDirectory, { recursive: true, force: true });
  });

  it.each(['sync', 'async'])(
    'preserves the entry JSX runtime and resolves paths per project (%s)',
    async (mode) => {
      const root = join(fixtureDirectory, mode);
      const tsconfig = JSON.stringify({
        compilerOptions: {
          jsx: 'react-jsx',
          paths: {
            'copy/*': ['./src/copy/*'],
            '@shop/*': ['../*/src/index.ts'],
          },
        },
      });

      for (const title of ['Shop', 'Checkout', 'Shipping']) {
        const project = join(root, title.toLowerCase());
        mkdirSync(join(project, 'src/copy'), { recursive: true });
        writeFileSync(join(project, 'package.json'), '{}');
        writeFileSync(join(project, 'tsconfig.json'), tsconfig);
        writeFileSync(
          join(project, 'src/copy/title.ts'),
          `export const title = ${JSON.stringify(title)};`
        );
      }

      writeFileSync(
        join(root, 'shipping/src/index.ts'),
        "export { title as shippingTitle } from 'copy/title';"
      );
      writeFileSync(
        join(root, 'checkout/src/index.ts'),
        `import { title } from 'copy/title';
         import { shippingTitle } from '@shop/shipping';
         export const steps = [title, shippingTitle];`
      );
      const entry = join(root, 'shop/src/checkout.content.tsx');
      writeFileSync(
        entry,
        `import { title } from 'copy/title';
         import { steps } from '@shop/checkout';
         export default { content: <span>{[title, ...steps].join(' / ')}</span> };`
      );

      // The sandbox supplies React even if esbuild falls back to classic JSX.
      const load = mode === 'sync' ? loadExternalFileSync : loadExternalFile;
      const dictionary = await load(entry, {
        mocks: {
          'react/jsx-runtime': {
            jsx: (_type: string, props: { children: string }) => props.children,
          },
        },
      });
      expect(dictionary).toEqual({ content: 'Shop / Checkout / Shipping' });
    }
  );

  it.each(['sync', 'async'])(
    'unwraps the default export of CommonJS packages in an ES module project (%s)',
    async (mode) => {
      const project = join(fixtureDirectory, `module-${mode}`);
      const packageDirectory = join(project, 'node_modules/legacy');
      mkdirSync(packageDirectory, { recursive: true });
      writeFileSync(join(project, 'package.json'), '{ "type": "module" }');
      writeFileSync(join(packageDirectory, 'package.json'), '{}');
      writeFileSync(
        join(packageDirectory, 'index.js'),
        `Object.defineProperty(exports, '__esModule', { value: true });
         exports.default = () => 'called';`
      );
      const entry = join(project, 'legacy.content.ts');
      writeFileSync(
        entry,
        "import legacy from 'legacy'; export default { content: legacy() };"
      );

      const load = mode === 'sync' ? loadExternalFileSync : loadExternalFile;

      expect(
        await load(entry, { projectRequire: createRequire(entry) })
      ).toEqual({ content: 'called' });
    }
  );

  it('keeps non-ASCII content intact', () => {
    const filePath = join(fixtureDirectory, 'translations.content.ts');
    const content = { ja: '日本語のテキスト', ar: 'نص عربي', emoji: '👋🏽 ok' };

    writeFileSync(
      filePath,
      `export default ${JSON.stringify({ key: 'translations', content })};\n`
    );

    expect(loadExternalFileSync(filePath)).toEqual({
      key: 'translations',
      content,
    });
  });
});
