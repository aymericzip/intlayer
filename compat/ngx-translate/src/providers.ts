import type {
  ClassProvider,
  FactoryProvider,
  Provider,
  Type,
} from '@angular/core';
import {
  DefaultMissingTranslationHandler,
  MissingTranslationHandler,
  TranslateCompiler,
  TranslateDefaultParser,
  TranslateLoader,
  TranslateNoOpCompiler,
  TranslateNoOpLoader,
  TranslateParser,
} from './handlers';
import { TRANSLATE_SERVICE_CONFIG, TranslateService } from './translateService';
import { TranslateStore } from './translateStore';
import type {
  ChildTranslateServiceConfig,
  RootTranslateServiceConfig,
  TranslateProvider,
} from './types';

/** A class to instantiate, or a factory returning the instance. */
type ClassOrFactory<T> = Type<T> | (() => T);

/** Whether a function is a class constructor rather than a factory. */
const isClass = (value: unknown): value is Type<unknown> =>
  typeof value === 'function' &&
  /^class\s/.test(Function.prototype.toString.call(value));

type PluginProvider<T> = {
  (implementation: Type<T>): ClassProvider;
  (factory: () => T): FactoryProvider;
};

/** Preserves Angular's provider subtype for both class and factory registrations. */
const providerFor = <T>(
  token: abstract new (...args: never[]) => T
): PluginProvider<T> =>
  ((value: ClassOrFactory<T>) =>
    isClass(value)
      ? { provide: token, useClass: value }
      : { provide: token, useFactory: value }) as PluginProvider<T>;

export const provideTranslateLoader = providerFor(TranslateLoader);
export const provideTranslateCompiler = providerFor(TranslateCompiler);
export const provideTranslateParser = providerFor(TranslateParser);
export const provideMissingTranslationHandler = providerFor(
  MissingTranslationHandler
);

/**
 * A plugin slot: the default class, a bare class / factory (wrapped), or a
 * ready provider.
 */
const resolvePluginProvider = <T>(
  token: abstract new (...args: never[]) => T,
  value: TranslateProvider | ClassOrFactory<T> | undefined,
  defaultClass: Type<T>
): Provider => {
  if (value === undefined) return { provide: token, useClass: defaultClass };
  if (typeof value === 'function') {
    return isClass(value)
      ? { provide: token, useClass: value }
      : { provide: token, useFactory: value };
  }
  return value;
};

const createProviders = (
  config: RootTranslateServiceConfig,
  isRoot: boolean
): Provider[] => [
  resolvePluginProvider(TranslateLoader, config.loader, TranslateNoOpLoader),
  resolvePluginProvider(
    TranslateCompiler,
    config.compiler,
    TranslateNoOpCompiler
  ),
  resolvePluginProvider(TranslateParser, config.parser, TranslateDefaultParser),
  resolvePluginProvider(
    MissingTranslationHandler,
    config.missingTranslationHandler,
    DefaultMissingTranslationHandler
  ),
  TranslateStore,
  { provide: TRANSLATE_SERVICE_CONFIG, useValue: { ...config, isRoot } },
  TranslateService,
];

/**
 * Root providers: `bootstrapApplication(App, { providers: [
 * provideIntlayer(), provideTranslateService({ fallbackLang: 'en' })] })`.
 */
export const provideTranslateService = (
  config: RootTranslateServiceConfig = {}
): Provider[] => createProviders(config, true);

/**
 * Providers for a lazy route or component subtree. Every service shares
 * intlayer's locale, so a child service only scopes runtime translations.
 */
export const provideChildTranslateService = (
  config: ChildTranslateServiceConfig = {}
): Provider[] => createProviders(config, false);
