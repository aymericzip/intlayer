import { createRequire } from 'node:module';
import { dirname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { getProjectRequire, normalizePath } from '@intlayer/config/utils';
import type { Plugin } from 'vite';

/** Marks the Angular partial declarations (`ɵɵngDeclarePipe`, …) to link. */
const PARTIAL_DECLARATION_MARKER = 'ɵɵngDeclare';

/** Directory of `@intlayer/ngx-translate`, in the form of Vite module ids. */
const PACKAGE_DIRECTORY = `${normalizePath(
  dirname(
    createRequire(import.meta.url).resolve(
      '@intlayer/ngx-translate/package.json'
    )
  )
)}/`;

export type LinkedModule = {
  code: string;
  map?: string | { mappings: string } | null;
};

/** Turns the partial declarations of one module into full definitions. */
export type PartialDeclarationLinker = (
  code: string,
  filePath: string
) => Promise<LinkedModule | null>;

type BabelCore = {
  transformAsync: (
    code: string,
    options: Record<string, unknown>
  ) => Promise<LinkedModule | null>;
};

/**
 * Loads the Angular linker of the app's `@angular/compiler-cli`, run through
 * the Babel version that compiler-cli ships with.
 */
export const loadAngularLinker = async (
  projectRoot: string
): Promise<PartialDeclarationLinker> => {
  const linkerPath = getProjectRequire(projectRoot).resolve(
    '@angular/compiler-cli/linker/babel'
  );
  const babelPath = createRequire(linkerPath).resolve('@babel/core');

  const [linkerModule, babel] = await Promise.all([
    import(pathToFileURL(linkerPath).href) as Promise<{ default: unknown }>,
    import(pathToFileURL(babelPath).href) as Promise<BabelCore>,
  ]);

  return (code, filePath) =>
    babel.transformAsync(code, {
      filename: filePath,
      sourceMaps: true,
      compact: false,
      configFile: false,
      babelrc: false,
      browserslistConfigFile: false,
      plugins: [linkerModule.default],
    });
};

/**
 * Links the Angular partial declarations `@intlayer/ngx-translate` ships.
 *
 * The Angular CLI links every dependency, but Analog only links `fesm20*`
 * files: without this plugin its builds fall back to the JIT compiler, which
 * production bundles do not include.
 */
export const linkPartialDeclarationsPlugin = (
  loadLinker: (
    projectRoot: string
  ) => Promise<PartialDeclarationLinker> = loadAngularLinker
): Plugin => {
  let projectRoot = process.cwd();
  let linkerPromise: Promise<PartialDeclarationLinker> | undefined;

  return {
    name: 'vite-ngx-translate-linker-plugin',
    configResolved: (config) => {
      projectRoot = config.root;
    },
    transform: {
      filter: { code: PARTIAL_DECLARATION_MARKER },
      handler: async (code, id) => {
        const [filePath] = id.split('?');

        if (
          !normalizePath(filePath).startsWith(PACKAGE_DIRECTORY) ||
          !code.includes(PARTIAL_DECLARATION_MARKER)
        ) {
          return null;
        }

        linkerPromise ??= loadLinker(projectRoot);
        const link = await linkerPromise;

        return link(code, filePath);
      },
    },
  };
};
