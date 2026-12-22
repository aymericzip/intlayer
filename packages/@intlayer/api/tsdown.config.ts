import { getOptions } from '@utils/tsdown-config';
import { defineConfig } from 'tsdown';

/**
 * intlayer-editor is resolved via tsconfig `paths`: its server types are
 * inlined into the emitted .d.ts so consumers of @intlayer/api do not need
 * it. So are the types it reads from `@intlayer/engine` and `@intlayer/entry`,
 * which are not dependencies of this package: `paths` maps them to the only
 * declaration files they need, so no barrel is copied. Every other import
 * stays a bare specifier (never resolved to a `node_modules` path of the
 * build machine).
 */
export default defineConfig(
  getOptions({
    types: {
      deps: {
        neverBundle: true,
        alwaysBundle: [
          'intlayer-editor',
          '@intlayer/engine/build',
          '@intlayer/entry/unmerged',
        ],
      },
      dts: {
        dtsOnly: true,
      },
    },
  })
);
