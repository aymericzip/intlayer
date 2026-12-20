import * as i0 from '@angular/core';
import { signal } from '@angular/core';
import { Subject } from 'rxjs';
import type {
  FactoryDeclaration,
  InjectableDeclaration,
} from './partialDeclarations';
import type {
  InterpolatableTranslation,
  InterpolatableTranslationObject,
  Language,
  TranslationChangeEvent,
} from './types';
import { getValue, mergeDeep } from './util';

/**
 * Runtime translations registered through `setTranslation()` / a loader.
 * Intlayer dictionaries are resolved separately and never copied here.
 */
export class TranslateStore {
  private readonly translationsSignal = signal<
    Record<Language, InterpolatableTranslationObject>
  >({});
  readonly translations = this.translationsSignal.asReadonly();

  private readonly translationChangeSubject =
    new Subject<TranslationChangeEvent>();
  readonly translationChange$ = this.translationChangeSubject.asObservable();

  private readonly languageList = signal<Language[]>([]);
  readonly languages = this.languageList.asReadonly();
  private readonly latestChange = signal<TranslationChangeEvent | null>(null);
  readonly lastTranslationChange = this.latestChange.asReadonly();

  getLanguages(): readonly Language[] {
    return this.languages();
  }
  addLanguages(languages: Language[]): void {
    this.languageList.update((current) => [
      ...new Set([...current, ...languages]),
    ]);
  }
  removeLanguages(languages: Language[]): void {
    this.languageList.update((current) =>
      current.filter((language) => !languages.includes(language))
    );
  }
  hasTranslationFor(language: Language): boolean {
    return this.translations()[language] !== undefined;
  }
  private notify(language: Language): void {
    const event = {
      lang: language,
      translations: this.getTranslations(language),
    };
    this.latestChange.set(event);
    this.translationChangeSubject.next(event);
  }

  getTranslations(language: Language): InterpolatableTranslationObject {
    return this.translations()[language] ?? {};
  }

  setTranslations(
    language: Language,
    translations: InterpolatableTranslationObject,
    shouldMerge: boolean
  ): void {
    this.translationsSignal.update((current) => ({
      ...current,
      [language]:
        shouldMerge && current[language]
          ? mergeDeep(current[language], translations)
          : translations,
    }));
    this.addLanguages([language]);
    this.notify(language);
  }

  deleteTranslations(language: Language): void {
    if (!this.hasTranslationFor(language)) return;
    this.translationsSignal.update(({ [language]: _removed, ...rest }) => rest);
    this.notify(language);
  }

  getTranslationValue(
    language: Language,
    key: string
  ): InterpolatableTranslation {
    return getValue(
      this.translations()[language],
      key
    ) as InterpolatableTranslation;
  }

  static ɵfac: i0.ɵɵFactoryDeclaration<TranslateStore, never> =
    i0.ɵɵngDeclareFactory({
      minVersion: '12.0.0',
      version: '17.0.0',
      ngImport: i0,
      type: TranslateStore,
      deps: [],
      target: i0.ɵɵFactoryTarget.Injectable,
    } as FactoryDeclaration) as never;
  static ɵprov: i0.ɵɵInjectableDeclaration<TranslateStore> =
    i0.ɵɵngDeclareInjectable({
      minVersion: '12.0.0',
      version: '17.0.0',
      ngImport: i0,
      type: TranslateStore,
    } as InjectableDeclaration) as never;
}
