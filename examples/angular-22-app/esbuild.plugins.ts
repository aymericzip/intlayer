/**
 * esbuild plugins added to the Angular build by the `plugins` option of the
 * `angular-intlayer` builders, in `angular.json`.
 */
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { getSiteUrl } from './scripts/siteUrl.ts';

const RAW_SUFFIX = '?raw';
const RAW_NAMESPACE = 'raw-source';

/** The part of the esbuild plugin API this file uses. */
type RawSourcePlugin = {
  name: string;
  setup: (build: {
    onResolve: (
      options: { filter: RegExp },
      callback: (args: { path: string; resolveDir: string }) => {
        path: string;
        namespace: string;
      }
    ) => void;
    onLoad: (
      options: { filter: RegExp; namespace: string },
      callback: (args: {
        path: string;
      }) => Promise<{ contents: string; loader: 'text' }>
    ) => void;
  }) => void;
};

/** The part of the esbuild plugin API the define plugin uses. */
type DefinePlugin = {
  name: string;
  setup: (build: {
    initialOptions: { define?: Record<string, string> };
  }) => void;
};

/**
 * Inlines `import.meta.env.NG_APP_SITE_URL` (see `src/env.d.ts`), the origin
 * of the absolute URLs of the SEO metadata, in the browser and server builds.
 */
const siteUrlPlugin: DefinePlugin = {
  name: 'site-url',
  setup: (build) => {
    build.initialOptions.define = {
      ...build.initialOptions.define,
      'import.meta.env.NG_APP_SITE_URL': JSON.stringify(getSiteUrl()),
    };
  },
};

/**
 * `import source from './Demo.ts?raw'` imports the text of a file, as in Vite:
 * the Code tab of each card shows the files the card runs.
 */
const rawSourcePlugin: RawSourcePlugin = {
  name: 'raw-source',
  setup: (build) => {
    // The path keeps its suffix, so the plugins that compile `.ts` files
    // leave it alone
    build.onResolve({ filter: /\?raw$/ }, ({ path, resolveDir }) => ({
      path: resolve(resolveDir, path),
      namespace: RAW_NAMESPACE,
    }));
    build.onLoad(
      { filter: /.*/, namespace: RAW_NAMESPACE },
      async ({ path }) => ({
        contents: await readFile(path.slice(0, -RAW_SUFFIX.length), 'utf8'),
        loader: 'text',
      })
    );
  },
};

export default [siteUrlPlugin, rawSourcePlugin];
