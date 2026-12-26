import { createAssetServer } from 'remix/assets';

const isDevelopment = process.env.NODE_ENV !== 'production';

/**
 * Serves the browser modules: the client entries (`src/**\/public/**`), the
 * browser entry, and the packages they import. The packages of this monorepo
 * live in the root `node_modules` and, for the Intlayer ones, in `packages`:
 * hence the extra `workspace` and `packages` mounts.
 */
export const assets = createAssetServer({
  basePath: '/assets',
  rootDir: process.cwd(),
  mounts: {
    app: 'src',
    npm: 'node_modules',
    workspace: '../../node_modules',
    packages: '../../packages',
  },
  allowFiles: ['src/entry.browser.ts', 'src/**/public/**'],
  // `remix-intlayer` serves the analytics and editor client entries
  allowPackages: ['remix', 'remix-intlayer', 'shiki'],
  denyFiles: ['src/**/*.test.*'],
  watch: isDevelopment,
  minify: !isDevelopment,
  fingerprint: !isDevelopment,
});
