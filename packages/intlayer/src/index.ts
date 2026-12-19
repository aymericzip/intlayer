/* oxlint-disable typescript/no-empty-interface -- Intlayer module augmentation registries */

import type {
  CustomIntlayerConfig,
  IntlayerConfig,
} from '@intlayer/types/config';
import type { Dictionary as DictionaryCore } from '@intlayer/types/dictionary';
import type {
  DeclaredLocales,
  RequiredLocales,
  SchemaKeys,
} from '@intlayer/types/module_augmentation';

/**
 * The dictionary type used to define the structure of a dictionary.
 * It is used to provide type safety and autocompletion when defining a dictionary.
 *
 * @example
 * ```ts
 * import { Dictionary } from 'intlayer';
 *
 * const dictionary: Dictionary = { ... };
 * ```
 */
type Dictionary<
  T = undefined,
  SchemaKey extends SchemaKeys | undefined = undefined,
> = DictionaryCore<T, SchemaKey, true>;

/**
 * The content of a dictionary.
 *
 * @deprecated Use `Dictionary<T>` instead.
 */
type DeclarationContent<
  T = undefined,
  SchemaKey extends SchemaKeys | undefined = undefined,
> = Dictionary<T, SchemaKey>;

export { ALL_LOCALES, type Locale } from '@intlayer/types/allLocales';
export type { ContentNode } from '@intlayer/types/dictionary';
export * as Locales from '@intlayer/types/locales';
export type {
  DeclaredLocales,
  LocalesValues,
  RequiredLocales,
  StrictModeLocaleMap,
} from '@intlayer/types/module_augmentation';

export type {
  CustomIntlayerConfig as IntlayerConfig,
  DeclarationContent,
  Dictionary,
};

import {
  content,
  /**
   * The editor configuration defined in the configuration.
   */
  editor,
  internationalization,
  /**
   * The Live Sync configuration defined in the configuration.
   */
  liveSync,
  log,
  routing,
} from '@intlayer/config/built';

/**
 * `RequiredLocales` resolves to `never` when the project declares no required
 * locale, which would make the array unusable. Fall back to the declared locales.
 */
type ConfiguredRequiredLocales = [RequiredLocales] extends [never]
  ? DeclaredLocales
  : RequiredLocales;

/**
 * The locales defined in the configuration.
 */
const locales = internationalization.locales as DeclaredLocales[];

/**
 * The required locales defined in the configuration.
 */
const requiredLocales =
  internationalization.requiredLocales as ConfiguredRequiredLocales[];

/**
 * The default locale defined in the configuration.
 */
const defaultLocale = internationalization.defaultLocale as DeclaredLocales;

/**
 * @deprecated Use `defaultLocale`, `locales`, `requiredLocales` or `editor` instead.
 *
 * Configuration of Intlayer.
 *
 */
const configuration: Pick<
  IntlayerConfig,
  'editor' | 'internationalization' | 'log' | 'routing' | 'content'
> = {
  editor,
  internationalization,
  log,
  content,
  routing,
};

/**
 * Returns the configuration of Intlayer.
 */
const getConfiguration = () => configuration;

export { file } from '@intlayer/core/file'; // Include specific export for browser because of node js function that can't be used in browser
export {
  compact,
  currency,
  date,
  Intl,
  number,
  percentage,
  relativeTime,
  units,
} from '@intlayer/core/formatters';
export {
  type AwaitableContent,
  getCondition,
  getDictionary,
  getDictionaryAsync,
  getEnumeration,
  /**
   * @deprecated Use `getEnumeration` instead.
   */
  getEnumeration as getEnumerationContent,
  getIntlayer,
  /**
   * @deprecated `getIntlayer` is awaitable: use `await getIntlayer(key, locale)`.
   */
  getIntlayerAsync,
  getNesting,
  getTranslation,
  /**
   * @deprecated Use `getTranslation` instead.
   */
  getTranslation as getTranslationContent,
} from '@intlayer/core/interpreter';
export type {
  GenerateSitemapOptions,
  Href,
  HrefObject,
  Localize,
  LocalizeContext,
  LocalizedHref,
  LocalizeMapper,
  LocalizeOptions,
  SitemapUrlEntry,
  StripRoutePrefix,
  WithOptionalRoutePrefix,
} from '@intlayer/core/localization';
export {
  comparePaths,
  generateSitemap,
  generateSitemapUrl,
  getBrowserLocale,
  getCanonicalPath,
  getHTMLTextDir,
  getLocale,
  getLocaleFromPath,
  getLocaleFromRequest,
  getLocaleLang,
  getLocaleName,
  getLocalizedPath,
  getLocalizedUrl,
  getMultilingualUrls,
  getPathWithoutLocale,
  getPrefix,
  getRewriteRules,
  isDeclaredLocale,
  localeDetector,
  localeFlatMap,
  localeMap,
  localeRecord,
  localeResolver,
  localize,
  localizeHref,
  normalizePath,
  validatePrefix,
} from '@intlayer/core/localization';
export { getMarkdownMetadata } from '@intlayer/core/markdown';
export {
  cond,
  enu,
  gender,
  html,
  insert,
  md,
  nest,
  plural,
  select,
  t,
} from '@intlayer/core/transpiler';
export {
  getCookie,
  /**
   * @deprecated Use `getLocaleFromStorageClient` or `getLocaleFromStorageServer` instead.
   */
  getLocaleFromStorage,
  getLocaleFromStorageClient,
  getLocaleFromStorageServer,
  LocaleStorageClient,
  LocaleStorageServer,
  /**
   * @deprecated Use `setLocaleInStorageClient` or `setLocaleInStorageServer` instead.
   */
  setLocaleInStorage,
  setLocaleInStorageClient,
  setLocaleInStorageServer,
} from '@intlayer/core/utils';

// Reexport here for CJS compatibility
// Fix ReferenceError: Cannot access 'xxx' before initialization
export {
  /**
   * @deprecated Use `defaultLocale`, `locales`, `requiredLocales` or `editor` instead.
   */
  configuration,
  defaultLocale,
  editor,
  /**
   * @deprecated Use `defaultLocale`, `locales`, `requiredLocales` or `editor` instead.
   */
  getConfiguration,
  liveSync,
  locales,
  requiredLocales,
  routing,
};

// --- Registries to be augmented by the generator ---
export interface __DictionaryRegistry {} // id -> interfaceof ictionary
export interface __DeclaredLocalesRegistry {} // 'fr': 1, 'en': 1, ...
export interface __RequiredLocalesRegistry {} // 'en': 1, ...
export interface __SchemaRegistry {} // id -> interface of schema
export interface __DatabaseRegistry {} // table -> { fields, translatable, references, relations }
export interface __DatabaseFunctionsRegistry {} // { module: typeof import('<database.functions>') }
export interface __StrictModeRegistry {} // one of: { strict: true } | { inclusive: true } | { loose: true }
export interface __EditorRegistry {} // one of: { enabled: true } | { enabled: false }
export interface __RoutingRegistry {} // { mode: 'prefix-no-default'; defaultLocale: 'en' }
export interface __FlagRegistry {} // flag key -> value type ('grid' | 'list', boolean)
