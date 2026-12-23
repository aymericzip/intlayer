import { readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { plugin, Transpiler } from 'bun';
import { compile, compileModule } from 'svelte/compiler';

/** Where the compiled components run: `svelte/server` or the DOM (jsdom). */
type SvelteTarget = 'client' | 'server';

const require = createRequire(import.meta.url);

/** One entry of a package `exports` map: a path, or a path per condition. */
type ExportEntry = string | { browser?: string; default?: string };

/** Resolves a `svelte` or `svelte/*` specifier with the `browser` condition. */
const resolveBrowserSvelte = (specifier: string): string => {
  const manifestPath = require.resolve('svelte/package.json');
  const { exports } = JSON.parse(readFileSync(manifestPath, 'utf8')) as {
    exports: Record<string, ExportEntry>;
  };
  const entry = exports[specifier.replace(/^svelte/, '.')];
  const relativePath =
    typeof entry === 'string' ? entry : (entry?.browser ?? entry?.default);

  if (!relativePath) throw new Error(`Svelte does not export ${specifier}`);

  return join(dirname(manifestPath), relativePath);
};

/**
 * Compiles the `.svelte` files imported after this call, so tests can render
 * them. Import the components dynamically after it: static imports load before
 * the plugin registers. On the client target, `svelte/*` resolves to its
 * browser entries, so `mount` and `flushSync` work under jsdom.
 */
export const registerSvelteLoader = (target: SvelteTarget): void => {
  plugin({
    name: `svelte-${target}-loader`,
    setup: (build) => {
      if (target === 'client') {
        build.onResolve({ filter: /^svelte(\/[\w/-]+)?$/ }, ({ path }) => ({
          path: resolveBrowserSvelte(path),
        }));
      }

      build.onLoad({ filter: /\.svelte$/ }, async ({ path }) => {
        const source = await readFile(path, 'utf8');
        const { js } = compile(source, { filename: path, generate: target });

        return { contents: js.code, loader: 'js' };
      });

      // Modules using runes
      build.onLoad({ filter: /\.svelte\.ts$/ }, async ({ path }) => {
        const source = await readFile(path, 'utf8');
        const { js } = compileModule(
          new Transpiler({ loader: 'ts' }).transformSync(source),
          { filename: path, generate: target }
        );

        return { contents: js.code, loader: 'js' };
      });
    },
  });
};
