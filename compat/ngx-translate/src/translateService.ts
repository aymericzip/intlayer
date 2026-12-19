import * as i0 from '@angular/core';
import {
  computed,
  DestroyRef,
  InjectionToken,
  inject,
  type Signal,
  signal,
  untracked,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { internationalization } from '@intlayer/config/built';
import { resolveMessageNodeToString } from '@intlayer/core/messageFormat';
import type { LocalesValues } from '@intlayer/types/module_augmentation';
import { createIntlayerClient } from 'angular-intlayer';
import {
  defer,
  filter,
  finalize,
  firstValueFrom,
  ReplaySubject,
  retry,
  share,
  take,
  takeUntil,
  tap,
  throwError,
  timer,
  forkJoin,
  switchMap,
  isObservable,
  map,
  merge,
  type Observable,
  of,
  Subject,
  startWith,
} from 'rxjs';
import {
  MissingTranslationHandler,
  TranslateCompiler,
  TranslateLoader,
  TranslateNoOpLoader,
  TranslateParser,
} from './handlers';
import type {
  FactoryDeclaration,
  InjectableDeclaration,
} from './partialDeclarations';
import { lookupRegistryTranslation } from './registryLookup';
import { TranslateStore } from './translateStore';
import type {
  FallbackLangChangeEvent,
  InterpolatableTranslation,
  InterpolatableTranslationObject,
  InterpolationParameters,
  LangChangeEvent,
  Language,
  TranslateServiceConfig,
  StrictTranslation,
  Translation,
  TranslationChangeEvent,
  TranslationObject,
} from './types';
import { insertValue, isDict, isString } from './util';

/** Resolved `provideTranslateService()` options. */
export const TRANSLATE_SERVICE_CONFIG =
  new InjectionToken<TranslateServiceConfig>('TRANSLATE_SERVICE_CONFIG');

/** A key, a key list, or a reactive source of either. */
type KeyInput = string | string[] | (() => string | string[]);

/** Resolves a plain value or a function / signal returning it. */
const readInput = <T>(input: T | (() => T)): T =>
  typeof input === 'function' ? (input as () => T)() : input;

/**
 * Abstract API of {@link TranslateService}. Declared as an interface (the
 * optional v18 members) merged with an abstract class, exactly as upstream,
 * so both are typed the same.
 */
// oxlint-disable-next-line typescript/no-unsafe-declaration-merging -- mirrors upstream's public declaration
export interface ITranslateService {
  instantArray?(
    keys: readonly string[],
    interpolateParams?: InterpolationParameters,
    lang?: Language
  ): Translation[];
  setFallbackLangs?(
    langs: readonly Language[]
  ): Observable<InterpolatableTranslationObject[]>;
  getFallbackLangs?(): readonly Language[];
  readonly fallbackLangs?: Signal<readonly Language[]>;
  deleteLanguage?(lang: Language): void;
  getAsync?(
    key: string | string[],
    interpolateParams?: InterpolationParameters,
    lang?: Language
  ): Promise<Translation>;
  hasTranslationKey?(key: string, lang?: Language): boolean;
}
// oxlint-disable-next-line typescript/no-unsafe-declaration-merging -- mirrors upstream's public declaration
export abstract class ITranslateService {
  abstract readonly onTranslationChange: Observable<TranslationChangeEvent>;
  abstract readonly onLangChange: Observable<LangChangeEvent>;
  abstract readonly onFallbackLangChange: Observable<FallbackLangChangeEvent>;
  abstract readonly onTranslationRefresh: Observable<void>;
  abstract use(lang: Language): Observable<InterpolatableTranslationObject>;
  abstract setFallbackLang(
    lang: Language
  ): Observable<InterpolatableTranslationObject>;
  abstract getFallbackLang(): Language | null;
  abstract addLangs(languages: Language[]): void;
  abstract getLangs(): readonly Language[];
  abstract reloadLang(
    lang: Language
  ): Observable<InterpolatableTranslationObject>;
  abstract resetLang(lang: Language): void;
  abstract instant(
    key: string | string[],
    interpolateParams?: InterpolationParameters,
    lang?: Language
  ): Translation;
  abstract translate(
    key: string | string[] | (() => string | string[]),
    params?:
      | InterpolationParameters
      | (() => InterpolationParameters | undefined),
    lang?: Language | (() => Language | undefined)
  ): Signal<Translation | TranslationObject>;
  abstract stream(
    key: string | string[],
    interpolateParams?: InterpolationParameters,
    lang?: Language
  ): Observable<Translation>;
  abstract getStreamOnTranslationChange(
    key: string | string[],
    interpolateParams?: InterpolationParameters,
    lang?: Language
  ): Observable<Translation>;
  abstract set(
    key: string,
    translation: string | TranslationObject,
    lang?: Language
  ): void;
  abstract get(
    key: string | string[],
    interpolateParams?: InterpolationParameters,
    lang?: Language
  ): Observable<Translation>;
  abstract setTranslation(
    lang: Language,
    translations: TranslationObject,
    shouldMerge?: boolean
  ): void;
  abstract setCompiledTranslation(
    lang: Language,
    translations: InterpolatableTranslationObject,
    shouldMerge?: boolean
  ): void;
  abstract getParsedResult(
    key: string | string[],
    interpolateParams?: InterpolationParameters,
    lang?: Language
  ): StrictTranslation | Observable<StrictTranslation>;
  abstract getBrowserLang(): Language | undefined;
  abstract getBrowserCultureLang(): Language | undefined;
  abstract readonly currentLang: Signal<Language | null>;
  abstract readonly fallbackLang: Signal<Language | null>;
  abstract readonly isLoading: Signal<boolean>;
  abstract getCurrentLang(): Language | null;
  abstract getTranslations(language: Language): InterpolatableTranslationObject;
  abstract getParent(): ITranslateService | null;
  abstract getRoot(): ITranslateService;
}

/**
 * ngx-translate's `TranslateService` over intlayer.
 *
 * - The active language is angular-intlayer's locale signal, so `use()`,
 *   `useLocale().setLocale()` and `useIntlayer()` share one locale.
 * - Keys resolve against runtime translations (`setTranslation()`, a
 *   configured loader) first, then the intlayer dictionaries — the first key
 *   segment names the dictionary (`'home.title'` → `home`).
 * - Everything is synchronous: dictionaries are bundled, so `get()` and
 *   `use()` emit immediately.
 */
export class TranslateService extends ITranslateService {
  private readonly intlayerClient = createIntlayerClient();
  private readonly config = inject(TRANSLATE_SERVICE_CONFIG, {
    optional: true,
  });

  private readonly parent: TranslateService | null =
    this.config?.isRoot === false
      ? inject(TranslateService, { skipSelf: true, optional: true })
      : null;
  getParent(): TranslateService | null {
    return this.parent;
  }
  getRoot(): TranslateService {
    return this.parent?.getRoot() ?? this;
  }

  readonly store = inject(TranslateStore);
  readonly currentLoader = inject(TranslateLoader);
  readonly compiler = inject(TranslateCompiler);
  readonly parser = inject(TranslateParser);
  readonly missingTranslationHandler = inject(MissingTranslationHandler);

  private readonly fallbackChain = signal<readonly Language[]>([]);
  readonly fallbackLangs: Signal<readonly Language[]> =
    this.parent?.fallbackLangs ?? this.fallbackChain.asReadonly();
  private readonly destroyRef = inject(DestroyRef);
  private readonly pendingLoads = signal(
    new Map<
      Language,
      {
        result: Observable<InterpolatableTranslationObject>;
        cancel: ReplaySubject<void>;
      }
    >()
  );
  private lastFallbackRequest?: readonly Language[];
  private lastLanguageRequest?: object;
  private readonly langChangeSubject = new Subject<LangChangeEvent>();
  private readonly fallbackLangChangeSubject =
    new Subject<FallbackLangChangeEvent>();

  /** The active language, shared with angular-intlayer. */
  readonly currentLang: Signal<Language> = computed(
    () => this.intlayerClient.locale() as Language
  );
  readonly fallbackLang: Signal<Language | null> = computed(
    () => this.fallbackLangs()[0] ?? null
  );
  readonly isLoading: Signal<boolean> = computed(
    () => this.pendingLoads().size > 0 || Boolean(this.parent?.isLoading())
  );

  readonly onLangChange: Observable<LangChangeEvent> =
    this.parent?.onLangChange ?? this.langChangeSubject.asObservable();
  readonly onFallbackLangChange: Observable<FallbackLangChangeEvent> =
    this.parent?.onFallbackLangChange ??
    this.fallbackLangChangeSubject.asObservable();
  /** @deprecated Use `onFallbackLangChange`. */
  readonly onDefaultLangChange = this.onFallbackLangChange;
  readonly onTranslationChange: Observable<TranslationChangeEvent> =
    this.store.translationChange$;
  /** Emits whenever displayed translations may have changed. */
  readonly onTranslationRefresh: Observable<void> = merge(
    this.onTranslationChange.pipe(
      filter(
        (event) =>
          event.lang === this.getCurrentLang() ||
          this.getFallbackLangs().includes(event.lang)
      )
    ),
    this.parent?.onTranslationRefresh ??
      merge(this.onLangChange, this.onFallbackLangChange)
  ).pipe(map(() => undefined));

  constructor() {
    super();

    const fallbackLang =
      this.config?.fallbackLang ?? this.config?.defaultLanguage;
    if (this.parent) {
      // Each child owns its loader and follows the languages selected by the root.
      const load = (languages: readonly Language[]) => {
        for (const language of languages) {
          if (language) this.loadTranslations(language);
        }
      };
      load([this.getCurrentLang(), ...this.getFallbackLangs()]);
      this.onLangChange
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe((event) => load([event.lang]));
      this.onFallbackLangChange
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe((event) => load(event.langs ?? [event.lang]));
    } else {
      this.addLangs(this.config?.langs ?? []);
      if (this.config?.lang) this.use(this.config.lang);
      if (this.config?.fallbackLangs)
        this.setFallbackLangs(this.config.fallbackLangs);
      else if (fallbackLang) this.setFallbackLang(fallbackLang);
    }
  }

  getCurrentLang(): Language {
    return untracked(this.currentLang);
  }

  getFallbackLang(): Language | null {
    return untracked(this.fallbackLang);
  }

  /** Sets the language whose translations fill the gaps of the active one. */
  setFallbackLang(lang: Language): Observable<InterpolatableTranslationObject> {
    return this.setFallbackLangs([lang]).pipe(
      map((translations) => translations[0] ?? {})
    );
  }

  getFallbackLangs(): readonly Language[] {
    return untracked(this.fallbackLangs);
  }

  setFallbackLangs(
    languages: readonly Language[]
  ): Observable<InterpolatableTranslationObject[]> {
    if (this.parent) return this.parent.setFallbackLangs(languages);
    const chain = [...new Set(languages)];
    this.lastFallbackRequest = chain;
    if (!this.getFallbackLang()) this.fallbackChain.set(chain);
    const pending = chain.length
      ? forkJoin(chain.map((language) => this.loadTranslations(language)))
      : of([]);
    pending.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (translations) => {
        if (this.lastFallbackRequest !== chain) return;
        this.fallbackChain.set(chain);
        this.fallbackLangChangeSubject.next({
          lang: chain[0] ?? '',
          translations: translations[0] ?? {},
          ...(chain.length !== 1 && { langs: chain }),
        });
      },
      error: (error) =>
        console.warn(
          `@intlayer/ngx-translate: failed to load fallback "${chain.join(', ')}"`,
          error
        ),
    });
    return pending;
  }

  /** @deprecated Use `setFallbackLang`. */
  setDefaultLang(lang: Language): Observable<InterpolatableTranslationObject> {
    return this.setFallbackLang(lang);
  }

  /** @deprecated Use `getFallbackLang`. */
  getDefaultLang(): Language | null {
    return this.getFallbackLang();
  }

  /** Activates a language, through angular-intlayer's locale. */
  use(lang: Language): Observable<InterpolatableTranslationObject> {
    if (this.parent) return this.parent.use(lang);
    const request = {};
    this.lastLanguageRequest = request;
    const pending = this.loadTranslations(lang);
    pending.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (translations) => {
        if (this.lastLanguageRequest !== request) return;
        if (lang !== this.getCurrentLang())
          this.intlayerClient.setLocale(lang as LocalesValues);
        this.langChangeSubject.next({ lang, translations });
      },
      error: (error) =>
        console.warn(
          `@intlayer/ngx-translate: failed to load "${lang}"`,
          error
        ),
    });
    return pending;
  }

  /**
   * Runs a configured loader once per language. Intlayer dictionaries need
   * none, so the default no-op loader short-circuits.
   */
  private loadTranslations(
    lang: Language
  ): Observable<InterpolatableTranslationObject> {
    if (
      this.currentLoader instanceof TranslateNoOpLoader ||
      lang in this.store.translations()
    ) {
      return of(this.store.getTranslations(lang));
    }

    const existing = untracked(this.pendingLoads).get(lang);
    if (existing) return existing.result;

    const policy = this.config?.retry;
    const retryOptions =
      typeof policy === 'number' ? { count: policy } : policy;
    const cancel = new ReplaySubject<void>(1);
    const clear = () => {
      this.pendingLoads.update((current) => {
        if (current.get(lang)?.cancel !== cancel) return current;
        const remaining = new Map(current);
        remaining.delete(lang);
        return remaining;
      });
    };
    const result = defer(() => {
      const source = this.currentLoader.getTranslation(lang);
      if (!retryOptions || retryOptions.count <= 0) return source;
      return source.pipe(
        retry({
          count: retryOptions.count,
          delay: (error: unknown, attempt: number) => {
            if (retryOptions.shouldRetry && !retryOptions.shouldRetry(error))
              return throwError(() => error);
            const delay =
              typeof retryOptions.delay === 'function'
                ? retryOptions.delay(error, attempt)
                : (retryOptions.delay ?? 100);
            if (!Number.isFinite(delay) || delay < 0 || delay > 2147483647) {
              throw new RangeError(
                '@ngx-translate/core: retry delay must be a finite number between 0 and 2147483647 milliseconds.'
              );
            }
            return timer(delay);
          },
        })
      );
    }).pipe(
      take(1),
      map((translations) =>
        this.compiler.compileTranslations(translations, lang)
      ),
      tap((translations) =>
        this.store.setTranslations(lang, translations, false)
      ),
      takeUntil(cancel),
      takeUntilDestroyed(this.destroyRef),
      tap({ next: clear, error: clear }),
      finalize(clear),
      share({
        connector: () => new ReplaySubject<InterpolatableTranslationObject>(1),
        resetOnError: false,
        resetOnComplete: false,
        resetOnRefCountZero: true,
      })
    );
    this.pendingLoads.update((current) =>
      new Map(current).set(lang, { result, cancel })
    );
    // use(), reloadLang() and fallback changes start the shared load immediately.
    result.subscribe({ error: () => undefined });
    return result;
  }

  reloadLang(lang: Language): Observable<InterpolatableTranslationObject> {
    this.resetLang(lang);
    return this.loadTranslations(lang);
  }

  resetLang(lang: Language): void {
    const pending = untracked(this.pendingLoads).get(lang);
    pending?.cancel.next();
    pending?.cancel.complete();
    this.store.deleteTranslations(lang);
  }

  /** Languages declared in intlayer plus any registered at runtime. */
  getLangs(): readonly Language[] {
    return [
      ...new Set([
        ...((internationalization?.locales ?? []) as Language[]),
        ...this.store.getLanguages(),
      ]),
    ];
  }

  addLangs(languages: Language[]): void {
    this.store.addLanguages(languages);
  }

  deleteLanguage(language: Language): void {
    if (this.lastFallbackRequest?.includes(language))
      this.lastFallbackRequest = undefined;
    this.store.removeLanguages([language]);
    this.resetLang(language);
  }

  getTranslations(lang: Language): InterpolatableTranslationObject {
    return this.store.getTranslations(lang);
  }

  getTranslation(lang: Language): Observable<InterpolatableTranslationObject> {
    return this.loadTranslations(lang);
  }

  /** Registers runtime translations, compiled by the configured compiler. */
  setTranslation(
    lang: Language,
    translations: TranslationObject,
    shouldMerge = false
  ): void {
    this.store.setTranslations(
      lang,
      this.compiler.compileTranslations(translations, lang),
      shouldMerge
    );
  }

  /** Registers translations that are already compiled. */
  setCompiledTranslation(
    lang: Language,
    translations: InterpolatableTranslationObject,
    shouldMerge = false
  ): void {
    this.store.setTranslations(lang, translations, shouldMerge);
  }

  /** Sets one runtime translation. */
  set(
    key: string,
    translation: string | TranslationObject,
    lang: Language = this.getCurrentLang()
  ): void {
    this.store.setTranslations(
      lang,
      insertValue(
        this.store.getTranslations(lang),
        key,
        isString(translation)
          ? this.compiler.compile(translation, lang)
          : this.compiler.compileTranslations(translation, lang)
      ),
      false
    );
  }

  /**
   * Interpolates a raw translation, recursing into subtrees. Strings go
   * through the configured parser (`{{ name }}`); functions are either
   * compiled runtime translations (parser) or intlayer nodes (resolver).
   */
  private interpolate(
    translation: InterpolatableTranslation,
    params: InterpolationParameters,
    lang: Language,
    isDictionaryContent: boolean,
    key: string
  ): Translation {
    if (Array.isArray(translation)) {
      return translation.map((item) =>
        this.interpolate(item, params, lang, isDictionaryContent, key)
      );
    }
    if (isDict(translation)) {
      return Object.fromEntries(
        Object.entries(translation).map(([key, value]) => [
          key,
          this.interpolate(value, params, lang, isDictionaryContent, key),
        ])
      );
    }
    if (isDictionaryContent && typeof translation === 'function') {
      return resolveMessageNodeToString(
        translation,
        params,
        lang as LocalesValues
      );
    }
    return this.parser.interpolate(translation, params, { key, lang }) ?? '';
  }

  /** Interpolated translation of `key` in `lang`, or `undefined`. */
  private resolveKey(
    key: string,
    params: InterpolationParameters,
    lang: Language
  ): Translation | undefined {
    const runtimeTranslation = this.store.getTranslationValue(lang, key);
    if (runtimeTranslation !== undefined && runtimeTranslation !== null) {
      return this.interpolate(
        runtimeTranslation as InterpolatableTranslation,
        params,
        lang,
        false,
        key
      );
    }

    const dictionaryContent = lookupRegistryTranslation(key, lang);
    if (dictionaryContent !== undefined && dictionaryContent !== null) {
      return this.interpolate(
        dictionaryContent as InterpolatableTranslation,
        params,
        lang,
        true,
        key
      );
    }

    return undefined;
  }

  /** Translation of a key, or of each key of a list. */
  getParsedResult(
    key: string | string[],
    interpolateParams?: InterpolationParameters,
    lang?: Language
  ): StrictTranslation | Observable<StrictTranslation> {
    if (Array.isArray(key)) {
      return Object.fromEntries(
        key.map((singleKey) => [
          singleKey,
          this.instant(singleKey, interpolateParams, lang),
        ])
      );
    }

    const targetLang = lang ?? this.currentLang();
    const candidates = lang
      ? [targetLang]
      : [targetLang, ...this.fallbackLangs()];

    for (const candidateLang of candidates) {
      if (!candidateLang) continue;

      const translation = this.resolveKey(
        key,
        interpolateParams ?? {},
        candidateLang
      );
      if (translation !== undefined) return translation as StrictTranslation;
    }

    if (this.parent)
      return this.parent.getParsedResult(key, interpolateParams, lang);
    return (
      this.missingTranslationHandler.handle({
        key,
        translateService: this,
        interpolateParams,
      }) ?? key
    );
  }

  /** Synchronous translation. Reads signals, so it is reactive in templates. */
  instant(
    key: string | string[],
    interpolateParams?: InterpolationParameters,
    lang?: Language
  ): Translation {
    if (!key?.length) return '';

    // Track runtime translation changes for signal consumers.
    this.store.translations();

    const result = this.getParsedResult(key, interpolateParams, lang);
    return isObservable(result) ? key : result;
  }

  /** Translates keys in input order, preserving duplicates. */
  instantArray(
    keys: readonly string[],
    interpolateParams?: InterpolationParameters,
    lang?: Language
  ): Translation[] {
    return keys.map((key) => this.instant(key, interpolateParams, lang));
  }

  hasTranslationKey(key: string, language?: Language): boolean {
    if (!key) return false;
    const candidates = language
      ? [language]
      : [this.currentLang(), ...this.fallbackLangs()];
    return (
      candidates.some(
        (candidate) =>
          this.store.getTranslationValue(candidate, key) != null ||
          lookupRegistryTranslation(key, candidate) != null
      ) || Boolean(this.parent?.hasTranslationKey(key, language))
    );
  }

  getAsync(
    key: string | string[],
    params?: InterpolationParameters,
    language?: Language
  ): Promise<Translation> {
    return firstValueFrom(this.get(key, params, language));
  }

  getStreamOnTranslationChange(
    key: string | string[],
    params?: InterpolationParameters,
    language?: Language
  ): Observable<Translation> {
    return this.onTranslationChange.pipe(
      startWith(null),
      switchMap(() => this.get(key, params, language))
    );
  }

  /** Emits the translation once. */
  get(
    key: string | string[],
    interpolateParams?: InterpolationParameters,
    lang?: Language
  ): Observable<Translation> {
    const translation = this.getParsedResult(key, interpolateParams, lang);
    return isObservable(translation) ? translation : of(translation);
  }

  /** Emits the translation now and after every language change. */
  stream(
    key: string | string[],
    interpolateParams?: InterpolationParameters,
    lang?: Language
  ): Observable<Translation> {
    return this.onTranslationRefresh.pipe(
      startWith(null),
      map(() => this.instant(key, interpolateParams, lang))
    );
  }

  /** Signal of the translation, updated on language or translation change. */
  translate(
    key: KeyInput,
    params?:
      | InterpolationParameters
      | (() => InterpolationParameters | undefined),
    lang?: Language | (() => Language | undefined)
  ): Signal<Translation> {
    return computed(() =>
      this.instant(readInput(key), readInput(params), readInput(lang))
    );
  }

  getBrowserLang(): Language | undefined {
    return TranslateService.getBrowserLang();
  }

  getBrowserCultureLang(): Language | undefined {
    return TranslateService.getBrowserCultureLang();
  }

  /** The browser's language without region, e.g. `"de"`. */
  static getBrowserLang(): Language | undefined {
    return TranslateService.getBrowserCultureLang()?.split(/[-_]/)[0];
  }

  /** The browser's language with region, e.g. `"de-DE"`. */
  static getBrowserCultureLang(): Language | undefined {
    if (typeof navigator === 'undefined') return undefined;
    return navigator.languages?.[0] ?? navigator.language;
  }

  static ɵfac: i0.ɵɵFactoryDeclaration<TranslateService, never> =
    i0.ɵɵngDeclareFactory({
      minVersion: '12.0.0',
      version: '17.0.0',
      ngImport: i0,
      type: TranslateService,
      deps: [],
      target: i0.ɵɵFactoryTarget.Injectable,
    } as FactoryDeclaration) as never;
  static ɵprov: i0.ɵɵInjectableDeclaration<TranslateService> =
    i0.ɵɵngDeclareInjectable({
      minVersion: '12.0.0',
      version: '17.0.0',
      ngImport: i0,
      type: TranslateService,
    } as InjectableDeclaration) as never;
}
