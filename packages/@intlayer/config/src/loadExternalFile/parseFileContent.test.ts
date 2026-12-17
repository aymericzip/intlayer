import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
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

  it('accepts esbuild filters from a plugin defined in the config VM', async () => {
    const config = join(fixtureDirectory, 'intlayer.config.ts');
    const entry = join(fixtureDirectory, 'plugin.content.ts');
    writeFileSync(
      config,
      `export default {
        plugins: [{
          name: 'example',
          esbuildPlugins: [{
            name: 'virtual-title',
            setup(build) {
              build.onResolve({ filter: /^title$/i }, () => ({
                path: 'title', namespace: 'copy'
              }));
              build.onLoad({ filter: /^title$/, namespace: 'copy' }, () => ({
                contents: 'export default "Checkout"'
              }));
            }
          }]
        }]
      };`
    );
    writeFileSync(entry, "export { default as title } from 'TITLE';");

    const { plugins } = loadExternalFileSync(config);
    const dictionary = await loadExternalFile(entry, {
      buildOptions: { plugins: plugins[0].esbuildPlugins },
    });
    expect(dictionary).toEqual({ title: 'Checkout' });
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
