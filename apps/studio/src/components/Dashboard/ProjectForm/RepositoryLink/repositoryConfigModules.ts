import localesSource from '@intlayer/types/locales?raw';
import type { Plugin } from 'esbuild';
import routingSource from 'intlayer/routing?raw';

// Nitro ships Studio without the workspace's node_modules. Keep these
// self-contained ESM entries in the server bundle for esbuild to inline.
const moduleSources = new Map([
  ['@intlayer/types/locales', localesSource],
  ['intlayer/routing', routingSource],
]);

/** Resolve configuration helpers without reading the deployed filesystem. */
export const repositoryConfigModules: Plugin = {
  name: 'repository-config-modules',
  setup: (build) => {
    const namespace = 'repository-config-modules';

    build.onResolve({ filter: /^(?:@intlayer|intlayer)\// }, ({ path }) =>
      moduleSources.has(path) ? { path, namespace } : undefined
    );
    build.onLoad({ filter: /.*/, namespace }, ({ path }) => ({
      contents: moduleSources.get(path),
      loader: 'js',
    }));
  },
};
