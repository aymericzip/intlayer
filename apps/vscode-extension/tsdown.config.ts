import { cp, mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { basename, dirname, resolve } from 'node:path';
import { defineConfig, type TsdownPlugin } from 'tsdown';

const require = createRequire(import.meta.url);

/**
 * Root directory of an installed package. Resolved through Node resolution
 * because bun workspaces hoist most packages to the monorepo root
 * node_modules. `fromPackageJsonPath` resolves relative to another package.
 */
const resolvePackageRoot = (
  packageName: string,
  fromPackageJsonPath: string = import.meta.url
): string =>
  dirname(
    createRequire(fromPackageJsonPath).resolve(`${packageName}/package.json`)
  );

/**
 * Helper to copy a folder into a specific subfolder of dist/assets
 */
async function copyPackageAssets(
  pkgName: string,
  subDirName: string,
  destRoot: string
) {
  try {
    const pkgRoot = resolvePackageRoot(pkgName);

    // Assume assets are in dist/assets or just assets (adjust if needed)
    const srcAssets = resolve(pkgRoot, 'dist/assets');
    const destAssets = resolve(destRoot, subDirName);

    // Copy recursively
    await mkdir(destAssets, { recursive: true });
    await cp(srcAssets, destAssets, { recursive: true });

    console.log(`✓ Copied assets: ${pkgName} -> dist/assets/${subDirName}`);
  } catch (error) {
    console.warn(
      `! Could not copy assets for ${pkgName} (it might not have any):`,
      (error as Error).message
    );
  }
}

/**
 * VS Code platform target (`vsce package --target <target>`), e.g. `linux-x64`,
 * `alpine-arm64`, `darwin-arm64`, `win32-x64`.
 *
 * When set, only the native bindings matching that target are copied into
 * dist/node_modules so each platform-specific VSIX stays small. When unset
 * (local builds), every installed binding is copied — which, with a default
 * `bun install`, is just the host platform's.
 */
const vsceTarget = process.env.VSCE_TARGET;

const bindingMatchesTarget = (binding: string): boolean => {
  if (!vsceTarget) return true;

  const [targetOs, targetArch] = vsceTarget.split('-');
  // VS Code calls musl-based Linux "alpine"; node packages call it "linux" + "musl"
  const nodeOs = targetOs === 'alpine' ? 'linux' : targetOs;

  if (!binding.includes(`${nodeOs}-${targetArch}`)) return false;

  // oxc-parser ships separate gnu/musl builds; esbuild ships a single
  // statically linked linux binary with neither suffix.
  if (nodeOs === 'linux') {
    const isMusl = binding.includes('musl');
    const isGnu = binding.includes('gnu');
    if (targetOs === 'alpine' && isGnu) return false;
    if (targetOs === 'linux' && isMusl) return false;
  }

  return true;
};

/**
 * Copy a package (plus the installed subset of its platform-specific
 * optional dependencies) into dist/node_modules.
 *
 * These packages ship native binaries and cannot be inlined, so they stay
 * external in the bundle. `vsce package` runs with `--no-dependencies` — it
 * skips the npm/yarn dependency walk, which is unusable here since
 * node_modules is installed by bun — so nothing outside dist/ is packaged.
 * Placing them in dist/node_modules keeps `require("esbuild")` resolvable
 * from dist/extension.js at runtime.
 */
const copyRuntimeDependency = async (pkgName: string, destRoot: string) => {
  const pkgJsonPath = require.resolve(`${pkgName}/package.json`);
  const pkgRoot = dirname(pkgJsonPath);

  await mkdir(dirname(resolve(destRoot, pkgName)), { recursive: true });
  await cp(pkgRoot, resolve(destRoot, pkgName), {
    recursive: true,
    dereference: true,
  });
  console.log(`✓ Copied runtime dep: ${pkgName} -> dist/node_modules`);

  // Native bindings live in sibling optional packages. A default `bun install`
  // only installs the host platform's; CI installs them all
  // (`bun install --os='*' --cpu='*' --libc='*'`) and filters per VSCE_TARGET.
  // Without `--libc='*'`, bun skips the musl builds the alpine targets need.
  const { optionalDependencies = {} } = require(pkgJsonPath);
  let copied = 0;

  for (const binding of Object.keys(optionalDependencies)) {
    if (!bindingMatchesTarget(binding)) continue;

    let bindingRoot: string;
    try {
      bindingRoot = resolvePackageRoot(binding, pkgJsonPath);
    } catch {
      continue; // Binding not installed for this platform
    }
    copied++;

    await mkdir(dirname(resolve(destRoot, binding)), { recursive: true });
    await cp(bindingRoot, resolve(destRoot, binding), {
      recursive: true,
      dereference: true,
    });
    console.log(`✓ Copied runtime dep: ${binding} -> dist/node_modules`);
  }

  if (vsceTarget && copied === 0) {
    throw new Error(
      `No native binding of ${pkgName} found for target ${vsceTarget}. ` +
        `Run \`bun install --os='*' --cpu='*' --libc='*'\` first.`
    );
  }
};

const sharedDeps = {
  alwaysBundle: [/(.*)/],
  onlyBundle: false as const,
  neverBundle: [
    'vscode',
    'esbuild',
    'picocolors',
    '@intlayer/ai',
    'fsevents',
    // oxc-parser loads platform-specific native bindings — cannot be inlined
    // (its bindings are then only required by the external package itself)
    'oxc-parser',
    'node:fs',
    'node:fs/promises',
    'node:path',
    'node:module',
    'node:child_process',
  ],
};

const sharedAlias = {
  // @intlayer/config has no bare "." export — redirect to /node (Node.js env).
  // Needed by @intlayer/lsp which imports the bare specifier.
  '@intlayer/config': resolve(
    resolvePackageRoot('@intlayer/config'),
    'dist/esm/node.mjs'
  ),
  // Point @intlayer/lsp/utils to the workspace build so the extension host
  // picks up the Oxc-based AST helpers without requiring a publish.
  '@intlayer/lsp/utils': resolve(
    resolvePackageRoot('@intlayer/lsp'),
    'dist/esm/utils.mjs'
  ),
};

// Extension-only alias: redirect @intlayer/config/built to the VS Code–aware
// implementation (uses the vscode API to load config per active editor).
// Must NOT be applied to the LSP server build, which runs in a plain Node
// process where `vscode` is unavailable.
const extensionAlias = {
  ...sharedAlias,
  '@intlayer/config/built': resolve('src/config-built.ts'),
};

/**
 * Line printed once every bundle of the current build is on disk. The
 * `watch` task in `.vscode/tasks.json` waits for it before F5 launches
 * the extension host — keep both in sync.
 */
const BUILD_READY_MESSAGE = '[intlayer-vscode] build ready';

/**
 * Logs {@link BUILD_READY_MESSAGE} once every named bundle has been written at
 * least once, then after each rebuild. The bundles build in parallel, so a
 * single "Rebuilt" line would fire before the other one (and the assets
 * copied in `writeBundle`) is ready.
 */
const createBuildReadyPlugin = (
  bundleNames: readonly string[]
): ((bundleName: string) => TsdownPlugin) => {
  const writtenBundles = new Set<string>();

  return (bundleName) => ({
    name: `build-ready-signal:${bundleName}`,
    writeBundle: {
      // Run after the asset copy plugin's writeBundle
      order: 'post',
      handler() {
        writtenBundles.add(bundleName);

        if (writtenBundles.size === bundleNames.length) {
          console.log(BUILD_READY_MESSAGE);
        }
      },
    },
  });
};

export default defineConfig((inlineConfig) => {
  // `tsdown --watch` (F5 / `bun run watch`): readable, source-mapped output
  // so breakpoints bind to src/ and stack traces are legible.
  const isWatchMode = Boolean(inlineConfig.watch);
  const buildReadyPlugin = createBuildReadyPlugin(['extension', 'lsp-server']);

  return [
    // ── Extension host process ────────────────────────────────────────────────
    {
      entry: {
        extension: './src/extension.ts',
      },
      format: 'cjs',
      outExtensions: () => ({ js: '.js' }),
      target: 'node20',
      clean: true,
      platform: 'node',
      minify: !isWatchMode,
      treeshake: true,
      sourcemap: isWatchMode,

      deps: sharedDeps,
      alias: extensionAlias,

      plugins: [
        /**
         * PLUGIN: Asset Loader Patch
         * Intercepts the internal virtual module used by @intlayer packages.
         * Injects a "Smart Search" readAsset function.
         */
        {
          name: 'patch-asset-loader',
          transform(_code, id) {
            // Match the virtual file path used inside @intlayer dependencies
            if (/[\\/]_virtual[\\/]_utils_asset\.(mjs|cjs|js)$/.test(id)) {
              console.log(`⚡ Patching asset loader in: ${basename(id)}`);

              return `
            import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
            import { join, basename } from 'node:path';

            // Recursive function to find a file in a directory tree
            function findFile(root, filename) {
              if (!existsSync(root)) return null;
              
              const entries = readdirSync(root);
              
              // Check current level
              if (entries.includes(filename)) {
                return join(root, filename);
              }
              
              // Search subdirectories
              for (const entry of entries) {
                const fullPath = join(root, entry);
                if (statSync(fullPath).isDirectory()) {
                  const found = findFile(fullPath, filename);
                  if (found) return found;
                }
              }
              return null;
            }

            export const readAsset = (relPath, encoding = 'utf8') => {
              const fileName = basename(relPath);
              const assetsRoot = join(__dirname, 'assets');

              // Search for the file anywhere inside dist/assets
              const foundPath = findFile(assetsRoot, fileName);

              if (!foundPath) {
                 throw new Error(\`Asset not found: \${fileName} (searched in \${assetsRoot})\`);
              }

              return readFileSync(foundPath, encoding);
            };
          `;
            }
            return null;
          },
        },

        /**
         * PLUGIN 2: Explicit Copy
         * Copies known dependency assets to dist/assets/SUBFOLDER
         */
        {
          name: 'copy-dependency-assets',
          async writeBundle() {
            const destRoot = resolve('dist/assets');

            // Copy your local HTML (not flattened, stays in dist root as per your request)
            await cp(
              resolve('src/explorer/searchInput.html'),
              resolve('dist/searchInput.html')
            ).catch(() => {});

            // Copy dependencies into namespaced folders to avoid collisions
            await copyPackageAssets('@intlayer/engine', 'engine', destRoot);
            await copyPackageAssets('@intlayer/cli', 'cli', destRoot);
            await copyPackageAssets('@intlayer/ai', 'ai', destRoot);

            // Externals that must remain requireable from the packaged extension
            const nodeModulesRoot = resolve('dist/node_modules');
            await copyRuntimeDependency('esbuild', nodeModulesRoot);
            await copyRuntimeDependency('oxc-parser', nodeModulesRoot);
          },
        },

        buildReadyPlugin('extension'),
      ],
    },

    // LSP server process
    // Bundled separately so it can run as a forked child process.
    // treeshake is disabled because @intlayer/lsp declares "sideEffects: false"
    // even though the server runs entirely through top-level side effects
    // (connection.listen(), documents.listen(), …).
    {
      entry: { 'lsp-server': './src/lsp-server.ts' },
      format: 'cjs',
      outExtensions: () => ({ js: '.js' }),
      target: 'node20',
      clean: false,
      platform: 'node',
      minify: !isWatchMode,
      treeshake: false,
      sourcemap: isWatchMode,
      deps: sharedDeps,
      alias: sharedAlias,
      plugins: [buildReadyPlugin('lsp-server')],
    },
  ];
});
