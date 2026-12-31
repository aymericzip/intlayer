import { join, resolve } from 'node:path';
import type {
  AiConfig,
  BuildConfig,
  CompilerConfig,
  CustomIntlayerConfig,
  CustomSystemConfig,
  DictionaryConfig,
  IntlayerConfig,
  LogFunctions,
  SystemConfig,
} from '@intlayer/types/config';
import {
  BUILD_MODE,
  CACHE,
  CHUNK_GROUPING,
  DICTIONARIES_PRELOAD,
  MINIFY,
  OUTPUT_FORMAT,
  PURGE,
  TRAVERSE_PATTERN,
  TYPE_CHECKING,
} from '../defaultValues/build';
import {
  COMPILER_CACHE,
  COMPILER_ENABLED,
  COMPILER_SAVE_COMPONENTS,
} from '../defaultValues/compiler';
import { WATCH } from '../defaultValues/content';
import {
  CONTENT_AUTO_TRANSFORMATION,
  IMPORT_MODE,
  LOCATION,
} from '../defaultValues/dictionary';
import {
  INTLAYER_DIR,
  SYSTEM_DIRECTORIES,
  type SystemDirectoryField,
} from '../defaultValues/system';
import { x } from '../logger';
import { isPackageInstalled } from '../utils';
import {
  bindLogFunction,
  buildAnalyticsFields,
  buildAuthFields,
  buildBrowserConfiguration,
  buildInternationalizationFields,
  buildLogFields,
} from './buildBrowserConfiguration';
import { resolveContentConfig } from './normalizeContentRules';
import { validateConfiguration } from './validateConfiguration';

export {
  type BrowserIntlayerConfig,
  buildAnalyticsFields,
  buildAuthFields,
  buildBrowserConfiguration,
  buildStudioFields,
  buildEditorFields,
  buildInternationalizationFields,
  buildLiveContentFields,
  buildLogFields,
  buildRoutingFields,
  extractBrowserConfiguration,
  type PublicAuthConfig,
  toPublicAuthConfig,
} from './buildBrowserConfiguration';

let storedConfiguration: IntlayerConfig;

/**
 * Optional companion package whose presence in the project dependency tree
 * opts the application into analytics collection.
 */
const ANALYTICS_PACKAGE_NAME = '@intlayer/analytics';

// ---------------------------------------------------------------------------
// Server-only field builders (Node.js — not browser-safe)
// ---------------------------------------------------------------------------

/**
 * Build the `system` section of the Intlayer configuration.
 *
 * Resolves `dir` from the project base directory, then every generated folder
 * from `dir`, following {@link SYSTEM_DIRECTORIES}.
 *
 * @param baseDir - Project root directory, over `system.baseDir`. Defaults to
 * `process.cwd()`.
 * @param customConfiguration - Partial user-supplied system config.
 * @returns A fully-resolved {@link SystemConfig}.
 */
export const buildSystemFields = (
  baseDir?: string,
  customConfiguration?: CustomSystemConfig
): SystemConfig => {
  // A relative `--base-dir` is read from the working directory
  const projectBaseDir = resolve(
    baseDir ?? customConfiguration?.baseDir ?? process.cwd()
  );
  const intlayerDir = resolve(
    projectBaseDir,
    customConfiguration?.dir ?? INTLAYER_DIR
  );

  const directories = Object.fromEntries(
    Object.entries(SYSTEM_DIRECTORIES).map(([field, folderName]) => [
      field,
      join(intlayerDir, folderName),
    ])
  ) as Record<SystemDirectoryField, string>;

  return {
    baseDir: projectBaseDir,
    dir: intlayerDir,
    ...directories,
    outputFormat: customConfiguration?.outputFormat ?? OUTPUT_FORMAT,
  };
};

/**
 * Build the `ai` section of the Intlayer configuration.
 *
 * @param customConfiguration - Partial user-supplied AI config.
 * @returns A fully-defaulted {@link AiConfig}.
 */
const buildAiFields = (customConfiguration?: Partial<AiConfig>): AiConfig => ({
  /**
   * AI configuration
   */
  provider: customConfiguration?.provider,

  /**
   * API key
   */
  apiKey: customConfiguration?.apiKey,

  /**
   * API model
   */
  model: customConfiguration?.model,

  /**
   * Temperature
   */
  temperature: customConfiguration?.temperature,

  /**
   * Application context
   *
   * Default: undefined
   *
   * The application context.
   *
   * Example: `'My application context'`
   *
   * Note: Can be used to provide additional context about the application to the AI model. You can add more rules (e.g. "You should not transform urls").
   */
  applicationContext: customConfiguration?.applicationContext,

  /**
   * Terms the AI translates in a given way, or leaves as they are
   *
   * Default: undefined
   *
   * Example: `[{ term: 'codebase', translate: false }]`
   */
  glossary: customConfiguration?.glossary,

  /**
   * Base URL for the AI API
   *
   * Default: undefined
   *
   * The base URL for the AI API.
   *
   * Example: `'http://localhost:5000'`
   *
   * Note: Can be used to point to a local, or custom AI API endpoint.
   */
  baseURL: customConfiguration?.baseURL,

  /**
   * Data serialization
   *
   * Options:
   * - "json": The industry standard. Highly reliable and structured, but consumes more tokens.
   * - "toon": An optimized format designed to reduce token consumption (cost-effective). However, it may slightly increase the risk of output inconsistency compared to standard JSON
   *
   * Default: `"json"`
   */
  dataSerialization: customConfiguration?.dataSerialization,
});

/**
 * Build the `build` section of the Intlayer configuration.
 *
 * @param customConfiguration - Partial user-supplied build config.
 * @returns A fully-defaulted {@link BuildConfig}.
 */
const buildBuildFields = (
  customConfiguration?: Partial<BuildConfig>
): BuildConfig => ({
  /**
   * Indicates the mode of the build
   *
   * Default: 'auto'
   *
   * If 'auto', the build will be enabled automatically when the application is built.
   * If 'manual', the build will be set only when the build command is executed.
   *
   * Can be used to disable dictionaries build, for instance when execution on Node.js environment should be avoided.
   */
  mode: customConfiguration?.mode ?? BUILD_MODE,

  /**
   * Indicates if the build should be optimized
   *
   * Default: process.env.NODE_ENV === 'production'
   *
   * If true, the build will be optimized.
   * If false, the build will not be optimized.
   *
   * Intlayer will replace all calls of dictionaries to optimize chunking. That way the final bundle will import only the dictionaries that are used.
   * All imports will stay as static import to avoid async processing when loading the dictionaries.
   *
   * Note:
   * - Intlayer will replace all call of `useIntlayer` with the defined mode by the `importMode` option.
   * - Intlayer will replace all call of `getIntlayer` with `getDictionary`.
   * - This option relies on the `@intlayer/babel` and `@intlayer/swc` plugins.
   * - In most cases, "dynamic" will be used for React applications, "async" for Vue.js applications.
   * - Ensure all keys are declared statically in the `useIntlayer` calls. e.g. `useIntlayer('navbar')`.
   */
  optimize: customConfiguration?.optimize,

  /**
   * Minify the dictionaries to reduce the bundle size.
   *
   * Default: false
   *
   * Note:
   * - This option will be ignored if `optimize` is disabled.
   * - This option will be ignore if `editor.enabled` is true.
   * - If there is edge cases where the minification is not working properly, the dictionary will be not minified.
   */
  minify: customConfiguration?.minify ?? MINIFY,

  /**
   * Purge the unused keys in a dictionaries
   *
   * Default: false
   *
   * Note:
   * - This option will be ignored if `optimize` is disabled.
   * - This option will be ignored if `editor.enabled` is true.
   */
  purge: customConfiguration?.purge ?? PURGE,

  /**
   * Group the per-locale dictionary chunks by the code-split boundary that uses
   * them, so a lazily loaded page fetches its content in one request.
   *
   * Default: true
   *
   * Note:
   * - Only applies to dictionaries using `importMode: 'dynamic'`.
   * - Only applies to the client build, and only when bundling (not in dev).
   */
  chunkGrouping: customConfiguration?.chunkGrouping ?? CHUNK_GROUPING,

  /**
   * Load a dictionary together with the chunk that uses it, instead of fetching
   * it once that chunk renders — so a reader renders synchronously rather than
   * suspending, and navigating no longer flashes a loading state.
   *
   * Default: true
   *
   * Note:
   * - Only applies to dictionaries using `importMode: 'dynamic'`.
   * - Only applies to the client build; the server keeps loading on demand.
   * - Requires a bundler supporting top-level await (Vite, esbuild).
   */
  dictionariesPreload:
    customConfiguration?.dictionariesPreload ?? DICTIONARIES_PRELOAD,

  /**
   * Pattern to traverse the code to optimize.
   *
   * Allows to avoid to traverse the code that is not relevant to the optimization.
   * Improve build performance.
   *
   * Default: ['**\/*.{js,ts,mjs,cjs,jsx,tsx}', '!**\/node_modules/**']
   *
   * Example: `['src/**\/*.{ts,tsx}', '../ui-library/**\/*.{ts,tsx}']`
   *
   * Note:
   * - This option will be ignored if `optimize` is disabled.
   * - Use glob pattern.
   */
  traversePattern: customConfiguration?.traversePattern ?? TRAVERSE_PATTERN,

  /**
   * Cache
   */
  cache: customConfiguration?.cache ?? CACHE,

  /**
   * Require function
   */
  require: customConfiguration?.require,

  /**
   * Indicates if the build should check TypeScript types
   *
   * Default: `false`
   *
   * If true, the build will check TypeScript types and log errors.
   * Note: This can slow down the build.
   */
  checkTypes: customConfiguration?.checkTypes ?? TYPE_CHECKING,

  /**
   * Indicates if content changes rebuild the related dictionaries
   */
  watch: customConfiguration?.watch ?? WATCH,

  /**
   * Command formatting the content files Intlayer writes
   *
   * Default: the formatter detected in the project
   */
  formatCommand: customConfiguration?.formatCommand,
});

/**
 * Build the `compiler` section of the Intlayer configuration.
 *
 * @param customConfiguration - Partial user-supplied compiler config.
 * @returns A fully-defaulted {@link CompilerConfig}.
 */
const buildCompilerFields = (
  customConfiguration?: Partial<CompilerConfig>
): CompilerConfig => ({
  /**
   * Indicates if the compiler should be enabled
   */
  enabled: customConfiguration?.enabled ?? COMPILER_ENABLED,

  /**
   * Indicates if the components should be saved after being transformed.
   */
  saveComponents:
    customConfiguration?.saveComponents ?? COMPILER_SAVE_COMPONENTS,

  /**
   * Attributes extracted on every element, on top of the built-in ones.
   */
  ...(customConfiguration?.extractAttributes && {
    extractAttributes: customConfiguration.extractAttributes,
  }),

  /**
   * Also extract the prose-like string props of components.
   */
  ...(customConfiguration?.extractComponentProps !== undefined && {
    extractComponentProps: customConfiguration.extractComponentProps,
  }),

  /**
   * Reuse the extraction of unchanged components between builds.
   */
  cache: customConfiguration?.cache ?? COMPILER_CACHE,
});

/**
 * Build the `dictionary` section of the Intlayer configuration.
 *
 * @param customConfiguration - Partial user-supplied dictionary config.
 * @returns A fully-defaulted {@link DictionaryConfig}.
 */
const buildDictionaryFields = (
  customConfiguration?: Partial<DictionaryConfig>
): DictionaryConfig => {
  const contentAutoTransformation =
    customConfiguration?.contentAutoTransformation ??
    CONTENT_AUTO_TRANSFORMATION;

  return {
    /**
     * Indicates if the content of the dictionary should be automatically transformed.
     *
     * Default: `false`
     */
    contentAutoTransformation:
      typeof contentAutoTransformation === 'object'
        ? {
            markdown: contentAutoTransformation.markdown ?? false,
            html: contentAutoTransformation.html ?? false,
            insertion: contentAutoTransformation.insertion ?? false,
          }
        : contentAutoTransformation,

    /**
     * File where `intlayer fill` keeps the state of the translated texts.
     *
     * Default: `'intlayer.journal.json'`
     */
    fillJournal: customConfiguration?.fillJournal,

    /**
     * The location of the dictionary.
     *
     * Default: `"hybrid"`
     */
    location: customConfiguration?.location ?? LOCATION,

    /**
     * Transform the dictionary in a per-locale dictionary.
     * Each field declared in a per-locale dictionary will be transformed in a translation node.
     * If missing, the dictionary will be treated as a multilingual dictionary.
     */
    locale: customConfiguration?.locale,

    /**
     * The title of the dictionary.
     */
    title: customConfiguration?.title,

    /**
     * The description of the dictionary.
     */
    description: customConfiguration?.description,

    /**
     * Tags to categorize the dictionaries.
     */
    tags: customConfiguration?.tags,

    /**
     * The priority of the dictionary.
     */
    priority: customConfiguration?.priority,

    /**
     * Indicates the mode of import to use for the dictionaries.
     *
     * Available modes:
     * - "static": The dictionaries are imported statically.
     *   In that case, Intlayer will replace all calls to `useIntlayer` with `useDictionary`.
     * - "dynamic": The dictionaries are imported dynamically in a synchronous component using the suspense API.
     *   In that case, Intlayer will replace all calls to `useIntlayer` with `useDictionaryDynamic`.
     * - "live": The dictionaries are imported dynamically using the live sync API.
     *   In that case, Intlayer will replace all calls to `useIntlayer` with `useDictionaryDynamic`.
     *   Live mode will use the live sync API to fetch the dictionaries. If the API call fails, the dictionaries will be imported dynamically as "dynamic" mode.
     *
     * Default: "static"
     *
     * By default, when a dictionary is loaded, it imports content for all locales as it's imported statically.
     *
     * Note:
     * - Dynamic imports rely on Suspense and may slightly impact rendering performance.
     * - If disabled all locales will be loaded at once, even if they are not used.
     * - This option relies on the `@intlayer/babel` and `@intlayer/swc` plugins.
     * - Ensure all keys are declared statically in the `useIntlayer` calls. e.g. `useIntlayer('navbar')`.
     * - This option will be ignored if `optimize` is disabled.
     * - This option will not impact the `getIntlayer`, `getDictionary`, `useDictionary`, `useDictionaryAsync` and `useDictionaryDynamic` functions. You can still use them to refine you code on manual optimization.
     * - The "live" allows to sync the dictionaries to the live sync server.
     */
    importMode: customConfiguration?.importMode ?? IMPORT_MODE,

    /**
     * The default message format for all dictionaries in the project.
     *
     * Default: 'intlayer'
     */
    format: customConfiguration?.format,
  };
};

// ---------------------------------------------------------------------------
// Main export
// ---------------------------------------------------------------------------

/**
 * Marks the issues an error logger printed last. A global symbol, because
 * the content loader evaluates its own copy of this module in another realm
 * that shares the host `console`.
 */
const LAST_LOGGED_ISSUES = Symbol.for('intlayer.lastLoggedConfigurationIssues');

/** A global symbol for the same reason: every copy of the module reads it. */
const IS_VALIDATION_PAUSED = Symbol.for(
  'intlayer.isConfigurationValidationPaused'
);

type ValidationState = { [IS_VALIDATION_PAUSED]?: boolean };

/**
 * Pauses or resumes the report of the configuration issues. The commands that
 * migrate a configuration file pause it: they load the previous configuration,
 * and would report the very keys they are about to move.
 */
export const pauseConfigurationValidation = (isPaused: boolean): void => {
  (globalThis as ValidationState)[IS_VALIDATION_PAUSED] = isPaused;
};

/** Error logger remembering the issues it printed last. */
type IssueTrackingLogger = ((...messages: never[]) => unknown) & {
  [LAST_LOGGED_ISSUES]?: string;
};

/**
 * Validate a user configuration in the background and log its issues as one
 * block, unless this logger already printed the same block last. A
 * configuration loaded several times by one command is reported once.
 *
 * @param customConfiguration - User-supplied configuration object.
 * @param logFunctions - Optional custom logging functions.
 */
const logConfigurationIssues = (
  customConfiguration: CustomIntlayerConfig,
  logFunctions?: LogFunctions
): void => {
  if ((globalThis as ValidationState)[IS_VALIDATION_PAUSED]) return;

  const issueTracker: IssueTrackingLogger =
    logFunctions?.error ?? console.error;
  const logError = bindLogFunction(logFunctions, 'error') ?? console.error;

  // Non-blocking: the schema (and zod) is only loaded when a configuration
  // is provided. A throwing custom logger must not surface as an unhandled
  // rejection.
  validateConfiguration(customConfiguration)
    .then((issues) => {
      const issueLines = issues
        .map(({ path, message }) => ` - ${path}: ${message}`)
        .join('\n');

      if (issueTracker[LAST_LOGGED_ISSUES] === issueLines) return;

      if (issueLines) {
        logError(`${x} Invalid configuration:\n${issueLines}`);
      }
      issueTracker[LAST_LOGGED_ISSUES] = issueLines;
    })
    .catch(() => undefined);
};

/**
 * Build the complete Intlayer configuration by merging user-supplied values
 * with defaults.
 *
 * Internally this function:
 * 1. Calls {@link buildBrowserConfiguration} to produce the browser-safe
 *    subset (internationalization, routing, editor, Studio, Live Content, public
 *    auth fields, log, metadata).
 * 2. Extends the result with full server-side fields:
 *    - `internationalization` — adds `requiredLocales` and `strictMode`.
 *    - `auth` — adds `clientSecret`.
 *    - `log` — adds custom log functions.
 *    - `system`, `content`, `ai`, `build`, `compiler`, `dictionary`.
 *
 * @param customConfiguration - Optional user-supplied configuration object.
 * @param baseDir - Project root directory. Defaults to `process.cwd()`.
 * @param logFunctions - Optional custom logging functions.
 * @returns A fully-built {@link IntlayerConfig}.
 */
export const buildConfigurationFields = (
  customConfiguration?: CustomIntlayerConfig,
  baseDir?: string,
  logFunctions?: LogFunctions
): IntlayerConfig => {
  if (customConfiguration) {
    logConfigurationIssues(customConfiguration, logFunctions);
  }

  // build browser-safe config (shared defaults, no Node.js deps)
  const browserConfig = buildBrowserConfiguration(customConfiguration);

  // extend shared fields with server-only additions
  const internationalizationConfig = buildInternationalizationFields(
    customConfiguration?.internationalization
  );

  const logConfig = buildLogFields(customConfiguration?.log, logFunctions);

  // build server-only fields
  const systemConfig = buildSystemFields(baseDir, customConfiguration?.system);

  storedConfiguration = {
    // Shared browser fields
    routing: browserConfig.routing,
    // Full (extended) shared fields
    internationalization: internationalizationConfig,
    auth: buildAuthFields({
      ...customConfiguration?.auth,
      backendURL: browserConfig.auth.backendURL,
    }),
    editor: browserConfig.editor,
    studio: browserConfig.studio,
    liveContent: browserConfig.liveContent,
    analytics: {
      ...buildAnalyticsFields(
        customConfiguration?.analytics,
        isPackageInstalled(ANALYTICS_PACKAGE_NAME, systemConfig.baseDir)
      ),
      ...(customConfiguration?.analytics?.auth && {
        auth: customConfiguration.analytics.auth,
      }),
      ...(customConfiguration?.analytics?.domains && {
        domains: customConfiguration.analytics.domains,
      }),
    },
    log: logConfig,
    // Server-only fields
    system: systemConfig,
    content: resolveContentConfig(
      customConfiguration?.content,
      systemConfig.baseDir
    ),
    ai: buildAiFields(customConfiguration?.ai),
    build: buildBuildFields(customConfiguration?.build),
    compiler: buildCompilerFields(customConfiguration?.compiler),
    dictionary: buildDictionaryFields(customConfiguration?.dictionary),
    plugins: customConfiguration?.plugins,
    schemas: customConfiguration?.schemas,
    database: customConfiguration?.database,
    flags: customConfiguration?.flags,
    experiments: customConfiguration?.experiments,
  } as IntlayerConfig;

  return storedConfiguration;
};
