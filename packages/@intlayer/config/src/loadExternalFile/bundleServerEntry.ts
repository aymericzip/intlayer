import {
  mkdir,
  readdir,
  readFile,
  rm,
  stat,
  writeFile,
} from 'node:fs/promises';
import { basename, join, resolve } from 'node:path';
import { build, type Plugin } from 'esbuild';

/** File of the bundle listing the sources it was built from. */
const INPUTS_FILE_NAME = 'inputs.json';

/** Entry of the bundle, in its directory. */
export const SERVER_ENTRY_FILE_NAME = 'handler.mjs';

/** Marks a resolution asked by the plugin itself. */
const NESTED_RESOLUTION = Symbol('nested-resolution');

const NODE_MODULES_PATTERN = /[\\/]node_modules[\\/]/;

/**
 * Bundles the code of the project and the Intlayer packages, which read the
 * aliases. Every other package is loaded from `node_modules` at run time.
 */
const createServerResolver = (alias: Record<string, string>): Plugin => ({
  name: 'intlayer-server-entry',
  setup: ({ onLoad, onResolve, resolve: resolveModule }) => {
    onResolve({ filter: /^[^./]/ }, async (args) => {
      if (args.pluginData === NESTED_RESOLUTION) return undefined;
      if (args.kind === 'entry-point' || /^[a-z]:[\\/]/i.test(args.path)) {
        return undefined;
      }
      if (alias[args.path]) return { path: alias[args.path] };

      // Guard of the React Server Components: this code is on the server
      if (args.path === 'server-only') {
        return { path: args.path, namespace: 'empty' };
      }

      const { path, errors, sideEffects } = await resolveModule(args.path, {
        kind: args.kind,
        importer: args.importer,
        resolveDir: args.resolveDir,
        pluginData: NESTED_RESOLUTION,
      });
      const isBundled =
        errors.length === 0 &&
        (args.path.startsWith('@intlayer/') ||
          !NODE_MODULES_PATTERN.test(path));

      return isBundled && resolve(path) === path
        ? { path, sideEffects }
        : { path: args.path, external: true };
    });
    onLoad({ filter: /.*/, namespace: 'empty' }, () => ({ contents: '' }));
  },
});

type ServerEntryOptions = {
  /** Source of the entry. */
  code: string;
  /** Directory of the project, where the imports of `code` are resolved. */
  baseDir: string;
  /** Directory of the bundle, emptied of its previous files. */
  outputDirectory: string;
  /** Absolute paths replacing some specifiers (see `getAlias`). */
  alias: Record<string, string>;
};

/**
 * Bundles server code of the project for Node.js or Bun, run without its
 * bundler: TypeScript, `tsconfig` paths and Intlayer aliases are resolved. Each
 * dynamic import stays a file of its own, loaded on demand.
 *
 * @returns The absolute path of the entry.
 */
export const bundleServerEntry = async ({
  code,
  baseDir,
  outputDirectory,
  alias,
}: ServerEntryOptions): Promise<string> => {
  const { outputFiles, metafile } = await build({
    stdin: { contents: code, loader: 'js', resolveDir: baseDir },
    absWorkingDir: baseDir,
    bundle: true,
    splitting: true,
    format: 'esm',
    platform: 'node',
    target: 'node20',
    outdir: outputDirectory,
    entryNames: 'handler',
    chunkNames: 'chunks/[name]-[hash]',
    outExtension: { '.js': '.mjs' },
    banner: {
      js: `import { createRequire as createNodeRequire } from 'node:module';\nconst require = createNodeRequire(import.meta.url);`,
    },
    logLevel: 'silent',
    metafile: true,
    write: false,
    plugins: [createServerResolver(alias)],
  });

  const chunksDirectory = join(outputDirectory, 'chunks');
  await mkdir(chunksDirectory, { recursive: true });

  const [entries, chunks] = [
    outputFiles.filter(({ path }) => basename(path) === SERVER_ENTRY_FILE_NAME),
    outputFiles.filter(({ path }) => basename(path) !== SERVER_ENTRY_FILE_NAME),
  ];

  // The entry last: it never names a chunk which is not written yet
  await Promise.all(
    chunks.map(({ path, contents }) => writeFile(path, contents))
  );
  await Promise.all(
    entries.map(({ path, contents }) => writeFile(path, contents))
  );

  const inputs = Object.keys(metafile.inputs)
    .filter((input) => input !== '<stdin>' && !input.startsWith('empty:'))
    .filter((input) => !NODE_MODULES_PATTERN.test(`/${input}`));

  await writeFile(
    join(outputDirectory, INPUTS_FILE_NAME),
    JSON.stringify(inputs)
  );

  const chunkNames = new Set(chunks.map(({ path }) => basename(path)));
  const writtenChunkNames = await readdir(chunksDirectory);

  await Promise.all(
    writtenChunkNames
      .filter((name) => !chunkNames.has(name))
      .map((name) => rm(join(chunksDirectory, name), { force: true }))
  );

  return join(outputDirectory, SERVER_ENTRY_FILE_NAME);
};

/**
 * Whether a bundle of {@link bundleServerEntry} is missing, or older than one
 * of its sources. Sources left out of a container image are ignored.
 *
 * @param outputDirectory - Directory of the bundle.
 * @param baseDir - Directory of the project.
 */
export const isServerEntryOutdated = async (
  outputDirectory: string,
  baseDir: string
): Promise<boolean> => {
  const inputsPath = join(outputDirectory, INPUTS_FILE_NAME);

  try {
    const [{ mtimeMs: builtAt }, inputs] = await Promise.all([
      stat(inputsPath),
      readFile(inputsPath, 'utf8').then(
        (content) => JSON.parse(content) as string[]
      ),
    ]);
    const modificationTimes = await Promise.all(
      inputs.map((input) =>
        stat(resolve(baseDir, input)).then(
          ({ mtimeMs }) => mtimeMs,
          () => 0
        )
      )
    );

    return modificationTimes.some((modifiedAt) => modifiedAt > builtAt);
  } catch {
    return true;
  }
};
