import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, extname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { compileFunction } from 'node:vm';
import type { Target } from '@angular-devkit/architect';
import { transpileTSToCJS } from '@intlayer/config/file';
import type { Plugin } from 'esbuild';
import {
  INTLAYER_PLUGIN_MARKER,
  intlayerEsbuildPlugin,
  isIntlayerEsbuildPlugin,
} from '../esbuild/plugin';
import { resolvePackageExport } from '../esbuild/resolvePackageExport';

/**
 * An entry of the `plugins` builder option: a file path, relative to the
 * workspace root, or a package specifier. The object form passes `options` to
 * the function the module exports, as `@angular-builders/custom-esbuild` does.
 */
export type EsbuildPluginEntry =
  | string
  | { path: string; options?: Record<string, unknown> };

/** Options the `angular-intlayer` builders add to Angular's. */
export type IntlayerBuilderOptions = {
  /** esbuild plugins to register next to the Intlayer plugin. */
  plugins?: EsbuildPluginEntry[];
};

type EsbuildPlugins = Plugin | Plugin[];

type EsbuildPluginFactory = (
  ...factoryArguments: unknown[]
) => EsbuildPlugins | Promise<EsbuildPlugins>;

export type CreateCodePluginsOptions = {
  /** The `plugins` entries to load. */
  entries: EsbuildPluginEntry[] | undefined;
  /** Directory the entries resolve from. */
  workspaceRoot: string;
  /** Options of the running builder, passed to plugin factories. */
  builderOptions: unknown;
  /** Target of the running builder, passed to plugin factories. */
  target: Target | undefined;
  /** Whether the Intlayer plugin regenerates dictionaries on change. */
  watch: boolean;
};

/** Extensions loaded through the Intlayer TypeScript loader. */
const TYPESCRIPT_EXTENSIONS = new Set(['.ts', '.mts', '.cts']);

/** Conditions a plugin package resolves with, as Node imports it. */
const PLUGIN_PACKAGE_CONDITIONS = ['node', 'import', 'require'] as const;

/**
 * Resolves an entry to a file: a path relative to the workspace root when that
 * file exists (custom-esbuild's format), a package specifier otherwise.
 */
const resolvePluginModulePath = (
  specifier: string,
  workspaceRoot: string
): string => {
  const filePath = resolve(workspaceRoot, specifier);

  if (existsSync(filePath)) return filePath;

  const packageExport = resolvePackageExport(
    specifier,
    workspaceRoot,
    PLUGIN_PACKAGE_CONDITIONS
  );

  if (!packageExport) {
    throw new Error(
      `Cannot find the esbuild plugins '${specifier}': no such file or package from ${workspaceRoot}.`
    );
  }

  return packageExport.path;
};

/** Whether a value is an object carrying a `default` export. */
const hasDefaultExport = (
  moduleExports: unknown
): moduleExports is { default: unknown } =>
  typeof moduleExports === 'object' &&
  moduleExports !== null &&
  'default' in moduleExports;

/**
 * Transpiles a TypeScript plugin file to CommonJS and runs it as Node runs a
 * module, in the main context: esbuild checks `filter` with `instanceof
 * RegExp`, which fails for values made in another V8 context.
 */
const loadTypeScriptModule = async (modulePath: string): Promise<unknown> => {
  const commonJsCode = await transpileTSToCJS(
    await readFile(modulePath, 'utf-8'),
    modulePath,
    { entryPoints: [modulePath] }
  );

  if (commonJsCode === undefined) {
    throw new Error(
      `Could not transpile the esbuild plugins of '${modulePath}'.`
    );
  }

  const commonJsModule: { exports: unknown } = { exports: {} };
  const evaluateModule = compileFunction(
    commonJsCode,
    ['exports', 'require', 'module', '__filename', '__dirname'],
    { filename: modulePath }
  );

  evaluateModule.call(
    commonJsModule.exports,
    commonJsModule.exports,
    createRequire(modulePath),
    commonJsModule,
    modulePath,
    dirname(modulePath)
  );

  return commonJsModule.exports;
};

/**
 * Loads the default export of a plugin module. TypeScript files are
 * transpiled; JavaScript files are imported natively, keeping ESM semantics.
 */
const loadPluginModuleExport = async (modulePath: string): Promise<unknown> => {
  const moduleExports = TYPESCRIPT_EXTENSIONS.has(extname(modulePath))
    ? await loadTypeScriptModule(modulePath)
    : await import(pathToFileURL(modulePath).href);

  return hasDefaultExport(moduleExports)
    ? moduleExports.default
    : moduleExports;
};

/** Whether a value has the shape of an esbuild plugin. */
const isEsbuildPlugin = (value: unknown): value is Plugin =>
  typeof value === 'object' &&
  value !== null &&
  typeof (value as Plugin).name === 'string' &&
  typeof (value as Plugin).setup === 'function';

/** Loads the plugins of one `plugins` entry. */
const loadPluginEntry = async (
  entry: EsbuildPluginEntry,
  { workspaceRoot, builderOptions, target }: CreateCodePluginsOptions
): Promise<Plugin[]> => {
  const specifier = typeof entry === 'string' ? entry : entry.path;
  const pluginExport = await loadPluginModuleExport(
    resolvePluginModulePath(specifier, workspaceRoot)
  );

  const factoryArguments =
    typeof entry === 'string'
      ? [builderOptions, target]
      : [entry.options, builderOptions, target];

  const plugins =
    typeof pluginExport === 'function'
      ? await (pluginExport as EsbuildPluginFactory)(...factoryArguments)
      : pluginExport;

  const pluginList: unknown[] = [plugins].flat();

  if (!pluginList.every(isEsbuildPlugin)) {
    throw new Error(
      `'${specifier}' must export an esbuild plugin, an array of plugins, or a function returning them.`
    );
  }

  return pluginList;
};

/**
 * Creates the esbuild plugins of an `angular-intlayer` builder: the Intlayer
 * plugin, then the `plugins` entries in order. When an entry already sets up
 * Intlayer (an `esbuild.plugins.ts` from the custom-esbuild setup, or a compat
 * adapter's plugin), its plugin is kept, with its options, instead, and
 * follows the builder's watch mode unless its own `watch` option is set.
 */
export const createCodePlugins = async (
  options: CreateCodePluginsOptions
): Promise<Plugin[]> => {
  const entryPlugins = await Promise.all(
    (options.entries ?? []).map((entry) => loadPluginEntry(entry, options))
  );
  const userPlugins = entryPlugins.flat();
  const userIntlayerPlugins = userPlugins.filter(isIntlayerEsbuildPlugin);

  if (userIntlayerPlugins.length > 0) {
    for (const plugin of userIntlayerPlugins) {
      plugin[INTLAYER_PLUGIN_MARKER].setDefaultWatch(options.watch);
    }

    return userPlugins;
  }

  return [
    intlayerEsbuildPlugin({ watch: options.watch }) as unknown as Plugin,
    ...userPlugins,
  ];
};
