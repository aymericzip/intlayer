import { readFileSync, statSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, extname, isAbsolute, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  type BuildOptions,
  type BuildResult,
  build,
  buildSync,
  type Metafile,
} from 'esbuild';
import { computeKeyId } from '../utils/cacheMemory';
import { getLoader } from './bundleFile';

export type TranspileOptions = BuildOptions & {
  /**
   * Optional custom esbuild instance to use for transpilation.
   * Useful in environments (e.g. VS Code extensions) where the bundled
   * esbuild binary may not match the host platform.
   * When provided, its `buildSync`/`build` methods are used instead of
   * the ones imported from the `esbuild` package.
   */
  esbuildInstance?: typeof import('esbuild');
};

type TranspileArgs =
  | [filePath: string, options?: TranspileOptions]
  | [code: string, filePath: string, options?: TranspileOptions];

const getTranspileInput = ([source, pathOrOptions, options]: TranspileArgs) =>
  typeof pathOrOptions === 'string'
    ? { filePath: pathOrOptions, code: source, options }
    : { filePath: source, code: undefined, options: pathOrOptions };

const getTransformationOptions = (
  filePath: string,
  code: string | undefined
): BuildOptions => ({
  // A file entry lets esbuild apply the nearest tsconfig to the entry's JSX
  // and resolve each imported helper with its own project's paths.
  ...(code === undefined
    ? { entryPoints: [resolve(filePath)] }
    : {
        stdin: {
          contents: code,
          loader: getLoader(extname(filePath)),
          resolveDir: dirname(filePath),
          sourcefile: filePath,
        },
      }),
  loader: {
    '.js': 'js',
    '.jsx': 'jsx',
    '.mjs': 'js',
    '.ts': 'ts',
    '.tsx': 'tsx',
    '.cjs': 'js',
    '.json': 'json',
    '.md': 'text',
    '.mdx': 'text',
  },
  format: 'cjs',
  target: 'node20',
  platform: 'node',
  // The output is evaluated in memory, never written: keeping non-ASCII text
  // as is instead of `\uXXXX` escapes makes translated content ~40% smaller
  charset: 'utf8',
  write: false,
  packages: 'external',
  bundle: true,
  // The metafile lists every bundled input, which the transpile cache uses to
  // invalidate when an imported file changes (the entry itself is keyed by hash).
  metafile: true,
  define: {
    'import.meta.url': JSON.stringify(pathToFileURL(filePath).href),
    'import.meta.env': 'process.env',
  },
});

/** Fingerprint of a bundled input file, used to detect changes without re-reading it. */
type TranspileCacheInput = {
  path: string;
  mtimeMs: number;
  size: number;
};

type TranspileCacheEntry = {
  /** Hash of the entry file's source code. */
  codeHash: string;
  /** Hash of the build options, so different option sets don't collide. */
  optionsKey: string;
  /** The transpiled CJS output. */
  output: string;
  /** Fingerprints of every non-entry input bundled into the output. */
  inputs: TranspileCacheInput[];
};

/**
 * In-memory cache of transpiled outputs keyed by entry file path (one entry
 * per file, so re-transpilations replace rather than accumulate).
 * The entry file is validated by content hash; bundled relative imports are
 * validated by mtime + size so an edited dependency invalidates the cache.
 */
const transpileCache = new Map<string, TranspileCacheEntry>();

const isInputUnchanged = (input: TranspileCacheInput): boolean => {
  try {
    const stats = statSync(input.path);
    return stats.mtimeMs === input.mtimeMs && stats.size === input.size;
  } catch {
    // File removed or unreadable — treat as changed
    return false;
  }
};

const getCachedTranspilation = (
  filePath: string,
  codeHash: string,
  optionsKey: string
): string | undefined => {
  const cacheEntry = transpileCache.get(filePath);

  if (!cacheEntry) return undefined;
  if (cacheEntry.codeHash !== codeHash) return undefined;
  if (cacheEntry.optionsKey !== optionsKey) return undefined;
  if (!cacheEntry.inputs.every(isInputUnchanged)) return undefined;

  return cacheEntry.output;
};

/**
 * Extracts the fingerprints of every bundled input from the esbuild metafile.
 * Returns `undefined` when an input cannot be fingerprinted (the result should
 * then not be cached, as invalidation would be unreliable).
 */
const getInputFingerprints = (
  metafile: Metafile | undefined,
  entryFilePath: string
): TranspileCacheInput[] | undefined => {
  if (!metafile) return undefined;

  const resolvedEntryFilePath = resolve(entryFilePath);
  const inputs: TranspileCacheInput[] = [];

  for (const inputPath of Object.keys(metafile.inputs)) {
    // Both file and in-memory entries are validated by content hash.
    if (inputPath === '<stdin>') continue;
    // Virtual modules from plugins (e.g. "plugin:...") cannot be fingerprinted
    if (inputPath.includes(':') && !isAbsolute(inputPath)) return undefined;

    const absoluteInputPath = isAbsolute(inputPath)
      ? inputPath
      : resolve(process.cwd(), inputPath);

    if (absoluteInputPath === resolvedEntryFilePath) continue;

    try {
      const stats = statSync(absoluteInputPath);
      inputs.push({
        path: absoluteInputPath,
        mtimeMs: stats.mtimeMs,
        size: stats.size,
      });
    } catch {
      return undefined;
    }
  }

  return inputs;
};

const setCachedTranspilation = (
  filePath: string,
  codeHash: string,
  optionsKey: string,
  moduleResult: BuildResult,
  output: string
): void => {
  const inputs = getInputFingerprints(moduleResult.metafile, filePath);

  // Without a usable metafile the cache cannot be invalidated reliably — skip
  if (!inputs) return;

  transpileCache.set(filePath, { codeHash, optionsKey, output, inputs });
};

/** Clears the in-memory transpilation cache (mainly for tests). */
export const clearTranspileCache = (): void => {
  transpileCache.clear();
};

/** Transpile a file or use the supplied source text for an in-memory entry. */
export const transpileTSToCJSSync = (
  ...args: TranspileArgs
): string | undefined => {
  const { filePath, code, options } = getTranspileInput(args);
  const { esbuildInstance, ...buildOptions } = options ?? {};

  const codeHash = computeKeyId([code ?? readFileSync(filePath, 'utf-8')]);
  const optionsKey = computeKeyId([code === undefined, buildOptions]);

  const cachedOutput = getCachedTranspilation(filePath, codeHash, optionsKey);
  if (typeof cachedOutput === 'string') return cachedOutput;

  const esbuildBuildSync = esbuildInstance?.buildSync ?? buildSync;

  // esbuild's worker thread service calls `new Worker(__filename, …)` on first use.
  // In Vite's SSR module runner the SSR-optimised chunk is ESM and __filename is
  // never declared (confirmed: accessing it throws ReferenceError, not undefined).
  // Because there is no local declaration the bare `__filename` lookup falls
  // through to globalThis, so we set it there to esbuild's own CJS entry-point –
  // the exact path esbuild would use if it were loaded in a normal CJS context.
  //
  // IMPORTANT: We save/restore the globals so this temporary shim does not leak
  // to other Vite plugins (e.g. `@vitejs/plugin-react-swc`) that check
  // `typeof __dirname !== "undefined"` to locate their own assets.
  const g = globalThis as Record<string, unknown>;
  const hadFilename = typeof g.__filename === 'string';
  const prevFilename = g.__filename;
  const prevDirname = g.__dirname;

  if (!hadFilename) {
    try {
      const _require = createRequire(import.meta.url);
      const esbuildEntry = _require.resolve('esbuild');
      g.__filename = esbuildEntry;
      g.__dirname = dirname(esbuildEntry);
    } catch {
      // Best-effort: if esbuild can't be resolved the caller's catch handles it
    }
  }

  let moduleResult: BuildResult;
  try {
    moduleResult = esbuildBuildSync({
      ...getTransformationOptions(filePath, code),
      ...buildOptions,
    });
  } finally {
    // Always restore the previous values so the globals don't linger.
    if (!hadFilename) {
      if (prevFilename === undefined) {
        // oxlint-disable-next-line typescript/no-dynamic-delete -- the global must be truly absent — assigning undefined would leave the key present and break `typeof __filename` checks in other tools
        delete g.__filename;
      } else {
        g.__filename = prevFilename;
      }
      if (prevDirname === undefined) {
        // oxlint-disable-next-line typescript/no-dynamic-delete -- same as __filename above
        delete g.__dirname;
      } else {
        g.__dirname = prevDirname;
      }
    }
  }

  const moduleResultString = moduleResult!.outputFiles?.[0]?.text;

  if (typeof moduleResultString === 'string') {
    setCachedTranspilation(
      filePath,
      codeHash,
      optionsKey,
      moduleResult!,
      moduleResultString
    );
  }

  return moduleResultString;
};

/** Transpile a file or use the supplied source text for an in-memory entry. */
export const transpileTSToCJS = async (
  ...args: TranspileArgs
): Promise<string | undefined> => {
  const { filePath, code, options } = getTranspileInput(args);
  const { esbuildInstance, ...buildOptions } = options ?? {};

  const codeHash = computeKeyId([code ?? (await readFile(filePath, 'utf-8'))]);
  const optionsKey = computeKeyId([code === undefined, buildOptions]);

  const cachedOutput = getCachedTranspilation(filePath, codeHash, optionsKey);
  if (typeof cachedOutput === 'string') return cachedOutput;

  // A one-shot build() releases its Go-side resources on completion and costs a
  // single service round-trip (context()+rebuild()+dispose() costs three).
  const esbuildBuild = esbuildInstance?.build ?? build;

  const moduleResult = await esbuildBuild({
    ...getTransformationOptions(filePath, code),
    ...buildOptions,
  });

  const moduleResultString = moduleResult.outputFiles?.[0]?.text;

  if (typeof moduleResultString === 'string') {
    setCachedTranspilation(
      filePath,
      codeHash,
      optionsKey,
      moduleResult,
      moduleResultString
    );
  }

  return moduleResultString;
};
