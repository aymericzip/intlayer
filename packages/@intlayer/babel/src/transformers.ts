import { transformAsync } from '@babel/core';
// Typed from `@babel/parser` rather than `@babel/core`'s
// `InputOptions['parserOpts']` (Babel 8's rename of `TransformOptions`): the
// two describe the same shape, but naming `@babel/core` in an exported type
// pulls its declaration file into every consumer's type-check, and that file
// needs `@types/convert-source-map` to resolve.
import type { ParserOptions } from '@babel/parser';
import type { CallerDescriptor } from '@intlayer/config/callers';
import { makeFieldRenameBabelPlugin } from './babel-plugin-intlayer-field-rename';
import {
  intlayerOptimizeBabelPlugin,
  type OptimizePluginOptions,
} from './babel-plugin-intlayer-optimize';
import {
  INTLAYER_CALLER_NAMES,
  makeUsageAnalyzerBabelPlugin,
  type PruneContext,
} from './babel-plugin-intlayer-usage-analyzer';
import { getParserPlugins } from './extractContent/utils/getParserPlugins';
import { extractScriptBlocks, injectScriptBlocks } from './extractScriptBlocks';

// ── Shared Babel parser configuration ─────────────────────────────────────────

/**
 * Babel parser options covering the superset of syntaxes used across all
 * supported frameworks (React / Vue / Svelte / Angular / …).
 */
export const BABEL_PARSER_OPTIONS: ParserOptions = {
  sourceType: 'module',
  allowImportExportEverywhere: true,
  // Astro frontmatter may `return new Response(...)` at the top level.
  allowReturnOutsideFunction: true,
  plugins: [
    'typescript',
    'jsx',
    'decorators-legacy',
    'functionBind',
    'exportDefaultFrom',
  ],
};

/**
 * {@link BABEL_PARSER_OPTIONS} for one source file: `.ts` files are parsed
 * without `jsx`, which reads a generic arrow (`<T>(value: T) => value`) as
 * an unclosed element.
 */
export const getBabelParserOptions = (
  sourceFilePath?: string
): ParserOptions => ({
  ...BABEL_PARSER_OPTIONS,
  plugins: [
    ...getParserPlugins(sourceFilePath),
    'functionBind',
    'exportDefaultFrom',
  ],
});

/**
 * Builds a fast pre-check regex that matches files potentially containing
 * native intlayer calls and/or the given compat namespace caller names.
 *
 * The result is used to skip files that definitely contain none of the
 * relevant function names, avoiding unnecessary Babel parsing.
 *
 * The native names come from {@link INTLAYER_CALLER_NAMES} rather than being
 * spelled out here: a name missing from this regex silently opts every file
 * using it out of the optimize, purge and minify passes, leaving its calls to
 * resolve through the dictionary registry — empty in browser bundles.
 *
 * Compat caller names are NOT hardcoded here — they are provided at runtime by
 * the compat adapter packages that configure the usage-analysis pipeline.
 *
 * @param extraCallerNames - Additional caller function names to match
 *   (e.g. `['useTranslation', 'getFixedT']` from `@intlayer/react-i18next`).
 * @returns A `RegExp` matching any of the native or provided caller names.
 */
export const buildUsageCheckRegex = (extraCallerNames?: string[]): RegExp => {
  const callerNames = [...INTLAYER_CALLER_NAMES, ...(extraCallerNames ?? [])];
  const uniqueNames = [...new Set(callerNames)];
  return new RegExp(`\\b(${uniqueNames.join('|')})\\b`);
};

/**
 * Fast pre-check: matches files that could contain native intlayer calls
 * (`useIntlayer` / `getIntlayer`). Used by the
 * optimize/transform pass, which only rewrites native calls.
 */
export const INTLAYER_USAGE_REGEX = buildUsageCheckRegex();

/** Usage-check regex covering only the native callers (no compat callers). */
const NATIVE_USAGE_CHECK_REGEX = INTLAYER_USAGE_REGEX;

/** Cache of usage-check regexes, keyed by the compat-caller array reference. */
const usageCheckRegexCache = new WeakMap<readonly CallerDescriptor[], RegExp>();

/**
 * Returns the usage-check regex for the given compat callers, memoised by the
 * array reference. Plugins pass the same options array for every analysed
 * file, so the regex is built once per build instead of once per file.
 */
export const getUsageCheckRegex = (
  compatCallers?: readonly CallerDescriptor[]
): RegExp => {
  if (!compatCallers || compatCallers.length === 0) {
    return NATIVE_USAGE_CHECK_REGEX;
  }

  let usageCheckRegex = usageCheckRegexCache.get(compatCallers);
  if (!usageCheckRegex) {
    usageCheckRegex = buildUsageCheckRegex(
      compatCallers.map((caller) => caller.callerName)
    );
    usageCheckRegexCache.set(compatCallers, usageCheckRegex);
  }
  return usageCheckRegex;
};

/**
 * Matches source files that are valid targets for usage analysis and Babel
 * transformation. Excludes sourcemap files, declaration files, and other
 * non-source extensions.
 */
export const SOURCE_FILE_REGEX = /\.(tsx?|[mc]?jsx?|vue|svelte|astro)$/;

/**
 * Transform options shared by every internal Babel pass.
 *
 * Project Babel configs are never loaded: these passes only analyse or rewrite
 * intlayer calls, so applying user presets here would transform the code a
 * second time — and looking the config files up costs a filesystem walk per
 * file (about two thirds of each pass's time).
 */
const getInternalTransformOptions = (sourceFilePath: string) =>
  ({
    parserOpts: getBabelParserOptions(sourceFilePath),
    babelrc: false,
    configFile: false,
  }) as const;

/**
 * Returns `true` when `code` is a raw SFC (Vue / Svelte / Astro source with
 * script-block delimiters) rather than plain or already-compiled JS.
 */
const isRawSfcSource = (sourceFilePath: string, code: string): boolean => {
  const scriptBlocks = extractScriptBlocks(sourceFilePath, code);
  return (
    scriptBlocks.length > 1 || (scriptBlocks[0]?.contentStartOffset ?? 0) > 0
  );
};

// ── High-level transformer functions ──────────────────────────────────────────

/**
 * Runs the usage-analysis Babel plugin on a single JS/TS code string.
 *
 * This is analysis-only: the transformed code output is discarded.
 * Throws if Babel cannot parse the content.
 */
const analyzeScriptContent = async (
  scriptContent: string,
  sourceFilePath: string,
  pruneContext: PruneContext,
  compatCallers?: CallerDescriptor[],
  sfcSource?: string
): Promise<void> => {
  await transformAsync(scriptContent, {
    filename: sourceFilePath,
    plugins: [
      makeUsageAnalyzerBabelPlugin(pruneContext, { compatCallers, sfcSource }),
    ],
    ...getInternalTransformOptions(sourceFilePath),
    ast: false,
    code: false, // analysis only – no output needed
  });
};

/**
 * Runs the usage-analysis Babel plugin on a source file, accumulating
 * field-usage data into `pruneContext`.
 *
 * For Vue / Svelte SFC files, script blocks are extracted before analysis so
 * Babel does not attempt to parse the full SFC syntax (templates, styles, …).
 * For plain JS/TS files, the whole file content is analysed directly.
 *
 * This is analysis-only: the transformed code output is discarded.
 * Throws if Babel cannot parse the file (caller should handle and flag
 * `pruneContext.hasUnparsableSourceFiles`).
 */
export const analyzeFieldUsageInFile = async (
  sourceFilePath: string,
  code: string,
  pruneContext: PruneContext,
  compatCallers?: CallerDescriptor[]
): Promise<void> => {
  const usageCheckRegex = getUsageCheckRegex(compatCallers);
  const scriptBlocks = extractScriptBlocks(sourceFilePath, code);

  // For SFC files (Vue / Svelte): scriptBlocks[0].contentStartOffset > 0
  // means we extracted actual <script> tags from the file.
  // For plain JS/TS: extractScriptBlocks returns the whole file as a single
  // block with offset 0, so we fall through to the same path.
  for (const block of scriptBlocks) {
    if (!usageCheckRegex.test(block.content)) continue;
    await analyzeScriptContent(
      block.content,
      sourceFilePath,
      pruneContext,
      compatCallers,
      // Template calls (`{$_('home.title')}`) live outside the script blocks.
      block.contentStartOffset > 0 ? code : undefined
    );
  }
};

/**
 * Applies field-renaming to a single JS/TS code string (not an SFC).
 *
 * Returns the renamed code string, or `null` if nothing changed or if
 * Babel failed to parse the input (caller should fall back to original code).
 */
export const renameFieldsInCode = async (
  code: string,
  sourceFilePath: string,
  pruneContext: PruneContext
): Promise<string | null> => {
  try {
    const result = await transformAsync(code, {
      filename: sourceFilePath,
      plugins: [makeFieldRenameBabelPlugin(pruneContext)],
      ...getInternalTransformOptions(sourceFilePath),
      ast: false,
    });
    return result?.code ?? null;
  } catch {
    return null; // parse failure – caller falls back to original code
  }
};

/**
 * Applies field-renaming to a source file, correctly handling both plain
 * JS/TS files and SFC files (Vue / Svelte) by operating on each script block
 * individually and injecting the results back into the original source.
 *
 * Returns the renamed code string, or `null` if nothing changed.
 */
export const renameFieldsInSourceFile = async (
  sourceFilePath: string,
  code: string,
  pruneContext: PruneContext
): Promise<string | null> => {
  if (pruneContext.dictionaryKeyToFieldRenameMap.size === 0) return null;
  if (!INTLAYER_USAGE_REGEX.test(code)) return null;

  if (isRawSfcSource(sourceFilePath, code)) {
    const scriptBlocks = extractScriptBlocks(sourceFilePath, code);

    // Raw SFC: rename each script block individually and inject back.
    const modifications: Array<{
      block: (typeof scriptBlocks)[number];
      modifiedContent: string;
    }> = [];

    for (const block of scriptBlocks) {
      if (!INTLAYER_USAGE_REGEX.test(block.content)) continue;

      const renamedCode = await renameFieldsInCode(
        block.content,
        sourceFilePath,
        pruneContext
      );
      if (renamedCode && renamedCode !== block.content) {
        modifications.push({ block, modifiedContent: renamedCode });
      }
    }

    if (modifications.length === 0) return null;
    return injectScriptBlocks(code, modifications);
  }

  // Plain JS/TS or compiled SFC (no block delimiters) – rename the whole file.
  return renameFieldsInCode(code, sourceFilePath, pruneContext);
};

/**
 * Runs the intlayer optimize Babel plugin on a source file, transforming
 * `useIntlayer('key')` / `getIntlayer('key')` calls into `useDictionary(_hash)`
 * / `getDictionary(_hash)` and injecting the corresponding dictionary imports.
 *
 * When `fieldRenamePruneContext` is given, dictionary field accesses are
 * renamed in the same Babel pass (see {@link renameFieldsInSourceFile}): the
 * rename plugin is listed first, so its `Program.exit` sees the dictionary
 * keys before the optimize plugin's `Program.exit` erases them — saving a
 * full parse and code generation per file. `code` must be plain or compiled
 * JS, as in a bundler's post-transform hook.
 *
 * Returns `{ code, map }` on success, or `null` if the transformation produced
 * no output.
 */
export const optimizeSourceFile = async (
  code: string,
  sourceFilePath: string,
  options: OptimizePluginOptions,
  fieldRenamePruneContext?: PruneContext
): Promise<{
  code: string;
  map: string | object | null | undefined;
} | null> => {
  const isRenaming =
    fieldRenamePruneContext !== undefined &&
    fieldRenamePruneContext.dictionaryKeyToFieldRenameMap.size > 0;

  const result = await transformAsync(code, {
    filename: sourceFilePath,
    plugins: [
      ...(isRenaming
        ? [makeFieldRenameBabelPlugin(fieldRenamePruneContext)]
        : []),
      [intlayerOptimizeBabelPlugin, options],
    ],
    ...getInternalTransformOptions(sourceFilePath),
  });

  if (!result?.code) return null;

  return { code: result.code, map: result.map };
};
