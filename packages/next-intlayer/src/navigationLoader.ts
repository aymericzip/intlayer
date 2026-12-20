import { dirname, relative } from 'node:path';
import {
  ensureNavigationAliasModule,
  getIsApplicationFile,
  type NavigationAlias,
  rewriteNavigationAliasImports,
} from '@intlayer/config/navigationAliases';
import { normalizePath } from '@intlayer/config/utils';

/**
 * Options of the loader. Turbopack serialises them to JSON, so they stay plain
 * values.
 */
export type IntlayerNavigationLoaderOptions = {
  /** Modules whose navigation is localized. */
  aliases: NavigationAlias[];
  /** Absolute directory of the generated localized modules. */
  outputDir: string;
};

/**
 * Structural view of the loader context, limited to what this loader uses:
 * shared by webpack and Turbopack's webpack-loader compatibility layer.
 */
type NavigationLoaderContext = {
  /** Absolute path of the file being compiled. */
  resourcePath: string;
  /** webpack 5 / Turbopack accessor for the loader options. */
  getOptions: () => IntlayerNavigationLoaderOptions;
};

/** Content declarations may hold code samples, never navigation. */
const CONTENT_DECLARATION_PATTERN = /\.content\.[cm]?[jt]sx?$/;

/**
 * Specifier of `filePath` relative to the importing file. An absolute path is
 * not portable across bundlers (Turbopack reads a leading `/` as the project
 * root) nor across platforms.
 */
const getRelativeSpecifier = (fromFile: string, filePath: string): string => {
  const relativePath = normalizePath(relative(dirname(fromFile), filePath));

  return relativePath.startsWith('.') ? relativePath : `./${relativePath}`;
};

/**
 * Points the application's imports of its router (`next/link`,
 * `next/navigation`…) to a generated module re-exporting it with its
 * navigation exports localized.
 *
 * Dependencies, content declarations and the generated modules themselves are
 * left untouched.
 */
const intlayerNavigationLoader = function (
  this: NavigationLoaderContext,
  source: string
): string {
  const { aliases, outputDir } = this.getOptions();

  if (
    !aliases?.length ||
    !getIsApplicationFile(this.resourcePath, outputDir) ||
    CONTENT_DECLARATION_PATTERN.test(this.resourcePath)
  ) {
    return source;
  }

  return (
    rewriteNavigationAliasImports(source, aliases, (alias) =>
      getRelativeSpecifier(
        this.resourcePath,
        ensureNavigationAliasModule(outputDir, alias)
      )
    ) ?? source
  );
};

export default intlayerNavigationLoader;
