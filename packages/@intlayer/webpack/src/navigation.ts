import { realpathSync } from 'node:fs';
import {
  ensureNavigationAliasModule,
  getIsApplicationFile,
  type NavigationAlias,
} from '@intlayer/config/navigationAliases';
import type { RuleSetRule } from 'webpack';

/** Scripts whose imports are localized. */
const SCRIPT_PATTERN = /\.[cm]?[jt]sx?$/;

/** Content declarations may hold code samples, never navigation. */
const CONTENT_DECLARATION_PATTERN = /\.content\.[cm]?[jt]sx?$/;

/**
 * webpack rule serving the application's imports of its router
 * (`react-router-dom`…) from a module re-exporting it with its navigation
 * exports localized: `<Link to="/about">` goes to `/fr/about` without changing
 * an import.
 *
 * Resolves instead of rewriting the source, for the application files only:
 * dependencies and the generated modules keep the native router.
 *
 * @param aliases - Modules to localize, from the presets (`reactRouterNavigation()`).
 * @param outputDir - Directory of the generated modules (`getNavigationAliasesDir`).
 * @returns The rule, or `undefined` without aliases.
 */
export const getNavigationRule = (
  aliases: readonly NavigationAlias[],
  outputDir: string
): RuleSetRule | undefined => {
  if (aliases.length === 0) return undefined;

  const alias = Object.fromEntries(
    aliases.map((navigationAlias) => [
      // `$`: the module itself, not its subpaths
      `${navigationAlias.module}$`,
      ensureNavigationAliasModule(outputDir, navigationAlias),
    ])
  );

  // webpack follows symbolic links: a generated module may come by either path
  const outputDirs = [...new Set([outputDir, realpathSync(outputDir)])];

  return {
    resource: (filePath: string) =>
      SCRIPT_PATTERN.test(filePath) &&
      !CONTENT_DECLARATION_PATTERN.test(filePath) &&
      outputDirs.every((directory) =>
        getIsApplicationFile(filePath, directory)
      ),
    resolve: { alias },
  };
};
