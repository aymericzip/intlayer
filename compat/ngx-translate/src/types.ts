import type { Provider } from '@angular/core';
import type { ITranslateService } from './translateService';

export type Language = string;

/** A compiled translation: a string, or a function of the parameters. */
export type InterpolateFunction = (
  params?: InterpolationParameters,
  context?: InterpolationContext
) => string;

/** Translation key and the language supplying an interpolated value. */
export type InterpolationContext = { key?: string; lang?: string };

/** A resolved translation and the context used for interpolation. */
export type TranslationLookupResult = {
  translation: InterpolatableTranslation;
  context: InterpolationContext;
};

export type InterpolationParameters = Record<string, unknown>;

export type TranslationObject = {
  [key: string]: Translation;
};

export type StrictTranslation =
  | string
  | StrictTranslation[]
  | TranslationObject
  | null
  | undefined;
export type Translation = StrictTranslation;
export type InterpolatableTranslation =
  | string
  | InterpolateFunction
  | InterpolatableTranslationObject
  | InterpolatableTranslation[]
  | undefined
  | null;

export type InterpolatableTranslationObject = {
  [key: string]: InterpolatableTranslation;
};

export type DeepReadonly<T> = T extends (infer R)[]
  ? ReadonlyArray<DeepReadonly<R>>
  : T extends (...args: never[]) => unknown
    ? T
    : T extends object
      ? { readonly [P in keyof T]: DeepReadonly<T[P]> }
      : T;

export type LangChangeEvent = {
  lang: Language;
  translations: InterpolatableTranslationObject;
};

export type TranslationChangeEvent = LangChangeEvent;

export type FallbackLangChangeEvent = {
  langs?: readonly Language[];
  lang: Language;
  translations: InterpolatableTranslationObject;
};

/** @deprecated Use {@link FallbackLangChangeEvent}. */
export type DefaultLangChangeEvent = FallbackLangChangeEvent;

export type MissingTranslationHandlerParams = {
  key: string;
  translateService: ITranslateService;
  interpolateParams?: object;
};

export type TranslateProvider = Provider | (() => unknown);

export type TranslateProviders = {
  loader?: TranslateProvider;
  compiler?: TranslateProvider;
  parser?: TranslateProvider;
  missingTranslationHandler?: TranslateProvider;
};

export type ChildTranslateServiceConfig = TranslateProviders & {
  /** Kept for API parity: every service shares intlayer's locale. */
  extend?: boolean;
  retry?: number | TranslateRetryConfig;
};

export type RootTranslateServiceConfig = ChildTranslateServiceConfig & {
  /** Language activated when the service is created. */
  lang?: Language;
  /** Language whose translations fill the gaps of the active one. */
  fallbackLang?: Language;
  fallbackLangs?: readonly Language[];
  langs?: Language[];
  /** @deprecated Use `fallbackLang`. */
  defaultLanguage?: Language;
  /** @deprecated Use `lang`. */
  useDefaultLang?: boolean;
};

export type TranslateRetryConfig = {
  count: number;
  delay?: number | ((error: unknown, retryAttempt: number) => number);
  shouldRetry?: (error: unknown) => boolean;
};

export type TranslateServiceConfig = Omit<
  RootTranslateServiceConfig,
  'fallbackLang'
> & { fallbackLang?: Language | null; isRoot: boolean };
