import { describe, expect, it } from 'bun:test';
import {
  getPendingLocales,
  INITIAL_TRANSLATIONS,
  translationsReducer,
} from './recordTranslations';

const changedTranslations = translationsReducer(INITIAL_TRANSLATIONS, {
  type: 'writeSource',
  titleKey: 'europe',
});

describe('translationsReducer', () => {
  it('marks the translations outdated when the source changes', () => {
    expect(changedTranslations.en).toEqual({
      titleKey: 'europe',
      status: 'source',
    });
    expect(changedTranslations.fr).toEqual({
      titleKey: 'back',
      status: 'stale',
    });
    expect(getPendingLocales(changedTranslations)).toEqual([
      'es',
      'de',
      'ja',
      'ar',
      'pt',
    ]);
  });

  it('changes nothing when the same title is written again', () => {
    expect(
      translationsReducer(INITIAL_TRANSLATIONS, {
        type: 'writeSource',
        titleKey: 'back',
      })
    ).toBe(INITIAL_TRANSLATIONS);
  });

  it('fills one language from the current source', () => {
    const translations = translationsReducer(changedTranslations, {
      type: 'autoFill',
      locale: 'es',
    });

    expect(translations.es).toEqual({ titleKey: 'europe', status: 'auto' });
    expect(translations.fr.status).toBe('stale');
  });

  it('keeps a hand-written translation manual', () => {
    const translations = translationsReducer(changedTranslations, {
      type: 'writeManual',
      locale: 'fr',
    });

    expect(translations.fr).toEqual({ titleKey: 'europe', status: 'manual' });
  });
});
