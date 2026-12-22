import { dirname, join } from 'node:path';
import { transform } from '@solidjs/compiler';
import { file, plugin } from 'bun';

/**
 * Client builds of the Solid runtime. The suite renders in the DOM (jsdom),
 * which the server builds that plain `bun test` resolves cannot do: they
 * expose `render` as a client-only stub and run no effects.
 */
const BROWSER_BUILDS: Record<string, string> = {
  'solid-js': 'solid.js',
  '@solidjs/web': 'web.js',
};

/** Path of the client build of `specifier`, next to the build it resolves to. */
const resolveBrowserBuild = (specifier: string, importer: string): string =>
  join(
    dirname(Bun.resolveSync(specifier, dirname(importer))),
    BROWSER_BUILDS[specifier]!
  );

/** Compile Solid JSX for the DOM, against the client runtime. */
plugin({
  name: 'solid-test',
  setup: (builder) => {
    builder.onResolve(
      { filter: /^(solid-js|@solidjs\/web)$/ },
      ({ path, importer }) => ({ path: resolveBrowserBuild(path, importer) })
    );
    builder.onLoad({ filter: /\.tsx$/ }, async ({ path }) => ({
      contents: transform(await file(path).text(), {
        filename: path,
        generate: 'dom',
      }).code,
      loader: 'ts',
    }));
  },
});
