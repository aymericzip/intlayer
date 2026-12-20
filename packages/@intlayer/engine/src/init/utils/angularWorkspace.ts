import { exists, readFileFromRoot } from './fileSystem';
import { parseJSONWithComments } from './jsonParser';

/** Name of the Angular CLI workspace file. */
export const ANGULAR_WORKSPACE_FILE = 'angular.json';

/** esbuild plugin the ngx-translate adapter registers through `plugins`. */
export const NGX_TRANSLATE_ESBUILD_PLUGIN = '@intlayer/ngx-translate/esbuild';

/** Module of the Intlayer esbuild plugin, for custom esbuild builders. */
export const INTLAYER_ESBUILD_PLUGIN = 'angular-intlayer/esbuild';

/**
 * Builders the `angular-intlayer` ones always replace. Its unit-test builder
 * also reads the `plugins` of a custom-esbuild build target, and stops the
 * Intlayer watcher with `--watch=false`, which custom-esbuild's does not.
 */
const ANGULAR_BUILDER_REPLACEMENTS: Record<string, string> = {
  '@angular/build:application': 'angular-intlayer:application',
  '@angular/build:dev-server': 'angular-intlayer:dev-server',
  '@angular/build:unit-test': 'angular-intlayer:unit-test',
  '@angular-builders/custom-esbuild:unit-test': 'angular-intlayer:unit-test',
};

/**
 * `@angular-builders/custom-esbuild` builders: the `angular-intlayer` ones take
 * the same `plugins` option, so they replace them as is.
 */
const CUSTOM_ESBUILD_BUILDER_REPLACEMENTS: Record<string, string> = {
  '@angular-builders/custom-esbuild:application':
    'angular-intlayer:application',
  '@angular-builders/custom-esbuild:dev-server': 'angular-intlayer:dev-server',
};

/** custom-esbuild options the `angular-intlayer` builders do not support. */
const CUSTOM_ESBUILD_ONLY_OPTIONS = ['indexHtmlTransformer', 'middlewares'];

/** Matches the Intlayer application builder followed by its `options` object. */
const INTLAYER_APPLICATION_OPTIONS_PATTERN =
  /"builder"\s*:\s*"angular-intlayer:application"\s*,\s*"options"\s*:\s*\{(\s*)/g;

/** An entry of the `plugins` builder option. */
type PluginEntry = string | { path: string };

/** The parts of an `angular.json` that hold build options. */
type AngularWorkspace = {
  projects?: Record<
    string,
    {
      architect?: Record<
        string,
        {
          options?: { plugins?: PluginEntry[] };
          configurations?: Record<string, { plugins?: PluginEntry[] }>;
        }
      >;
    }
  >;
};

/** Replaces each builder string of `replacements` in a workspace file. */
const replaceBuilders = (
  content: string,
  replacements: Record<string, string>
): string =>
  Object.entries(replacements).reduce(
    (updatedContent, [currentBuilder, intlayerBuilder]) =>
      updatedContent.replaceAll(
        JSON.stringify(currentBuilder),
        JSON.stringify(intlayerBuilder)
      ),
    content
  );

/**
 * Whether the Angular workspace already builds with an `angular-intlayer`
 * builder.
 */
export const hasAngularIntlayerBuilders = (content: string): boolean =>
  content.includes('"angular-intlayer:');

/**
 * custom-esbuild options of the workspace that the `angular-intlayer`
 * builders do not support. While any is set, the custom-esbuild builders stay.
 */
export const getCustomEsbuildOnlyOptions = (content: string): string[] =>
  CUSTOM_ESBUILD_ONLY_OPTIONS.filter((option) =>
    content.includes(JSON.stringify(option))
  );

/**
 * Points the `@angular/build` application, dev-server and unit-test targets of
 * an `angular.json` at the `angular-intlayer` builders, with the
 * `@angular-builders/custom-esbuild` unit-test target. Its application and
 * dev-server targets follow when none of their options is missing from the
 * Intlayer builders. Only the builder strings change, so the file keeps its
 * formatting.
 */
export const setAngularIntlayerBuilders = (content: string): string => {
  const updatedContent = replaceBuilders(content, ANGULAR_BUILDER_REPLACEMENTS);

  return getCustomEsbuildOnlyOptions(updatedContent).length > 0
    ? updatedContent
    : replaceBuilders(updatedContent, CUSTOM_ESBUILD_BUILDER_REPLACEMENTS);
};

/**
 * Adds an esbuild plugin to the `plugins` option of the targets built with
 * `angular-intlayer:application`, as the first option. A target that already
 * lists plugins is left as is: its plugin files may register it already.
 */
export const addAngularBuildPlugin = (
  content: string,
  pluginSpecifier: string
): string => {
  const pluginEntry = JSON.stringify(pluginSpecifier);

  if (content.includes(pluginEntry)) return content;

  return content.replace(
    INTLAYER_APPLICATION_OPTIONS_PATTERN,
    (match: string, optionsIndentation: string, offset: number) => {
      const nextBuilderIndex = content.indexOf('"builder"', offset + 1);
      const targetContent = content.slice(
        offset,
        nextBuilderIndex === -1 ? undefined : nextBuilderIndex
      );

      if (targetContent.includes('"plugins"')) return match;

      const hasOtherOptions = content[offset + match.length] !== '}';

      return hasOtherOptions
        ? `${match}"plugins": [${pluginEntry}],${optionsIndentation}`
        : `${match}"plugins": [${pluginEntry}]${optionsIndentation}`;
    }
  );
};

/**
 * The files and packages the `plugins` options of an `angular.json` list, in
 * every target and configuration.
 */
export const getAngularPluginEntries = (content: string): string[] => {
  const workspace = parseJSONWithComments(content) as AngularWorkspace;

  return Object.values(workspace.projects ?? {})
    .flatMap((project) => Object.values(project.architect ?? {}))
    .flatMap((target) => [
      target.options,
      ...Object.values(target.configurations ?? {}),
    ])
    .flatMap((options) => options?.plugins ?? [])
    .map((entry) => (typeof entry === 'string' ? entry : entry.path));
};

/**
 * Whether the `plugins` options of an `angular.json` register a plugin
 * package: listed as is, or imported by one of the plugin files they list.
 */
export const registersAngularPlugin = async (
  rootDir: string,
  content: string,
  pluginSpecifier: string
): Promise<boolean> => {
  for (const entry of getAngularPluginEntries(content)) {
    if (entry === pluginSpecifier) return true;

    if (
      (await exists(rootDir, entry)) &&
      (await readFileFromRoot(rootDir, entry)).includes(pluginSpecifier)
    ) {
      return true;
    }
  }

  return false;
};
