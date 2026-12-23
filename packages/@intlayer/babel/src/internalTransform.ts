import type { PluginObject, PluginTarget } from '@babel/core';
// Typed from `@babel/parser` rather than `@babel/core`'s
// `InputOptions['parserOpts']` (Babel 8's rename of `TransformOptions`): the
// two describe the same shape, but naming `@babel/core` in an exported type
// pulls its declaration file into every consumer's type-check, and that file
// needs `@types/convert-source-map` to resolve.
import type { ParserOptions } from '@babel/parser';
import { getParserPlugins } from './extractContent/utils/getParserPlugins';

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
 * Stops Babel from walking the file for the plugins of a pass. The intlayer
 * plugins only declare `Program` handlers and walk what they need from there,
 * so that walk would call no visitor. `Program.exit` still runs.
 */
const programHandlersOnlyPlugin = (): PluginObject => ({
  name: 'intlayer-program-handlers-only',
  visitor: {
    Program: {
      enter: (programPath) => programPath.skipKey('body'),
    },
  },
});

type InternalTransformOptions = {
  filename: string;
  plugins: (PluginTarget | [PluginTarget, object])[];
  parserOpts: ParserOptions;
  babelrc: false;
  configFile: false;
};

/**
 * Transform options shared by every internal Babel pass.
 *
 * Project Babel configs are never loaded: these passes only analyse or rewrite
 * intlayer calls, so applying user presets here would transform the code a
 * second time — and looking the config files up costs a filesystem walk per
 * file (about two thirds of each pass's time).
 *
 * @param plugins - Plugins of the pass, declaring `Program` handlers only.
 */
export const getInternalTransformOptions = (
  sourceFilePath: string,
  plugins: InternalTransformOptions['plugins']
): InternalTransformOptions => ({
  filename: sourceFilePath,
  plugins: [programHandlersOnlyPlugin, ...plugins],
  parserOpts: getBabelParserOptions(sourceFilePath),
  babelrc: false,
  configFile: false,
});
