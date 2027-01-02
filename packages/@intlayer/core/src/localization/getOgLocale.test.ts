import { describe, expect, it } from 'bun:test';
import * as Locales from '@intlayer/types/locales';
import type { LocalesValues } from '@intlayer/types/module_augmentation';
import { getOgLocale } from './getOgLocale';

describe('getOgLocale', () => {
  it('should keep the country of the locale', () => {
    expect(getOgLocale(Locales.ENGLISH_UNITED_KINGDOM)).toBe('en_GB');
    expect(getOgLocale(Locales.FRENCH_CANADA)).toBe('fr_CA');
    expect(getOgLocale('pt-PT' as LocalesValues)).toBe('pt_PT');
  });

  it('should add the most likely country to a bare language', () => {
    expect(getOgLocale(Locales.ENGLISH)).toBe('en_US');
    expect(getOgLocale(Locales.FRENCH)).toBe('fr_FR');
    expect(getOgLocale(Locales.JAPANESE)).toBe('ja_JP');
    expect(getOgLocale(Locales.UKRAINIAN)).toBe('uk_UA');
  });

  it('should drop the script, and use it to find the country', () => {
    expect(getOgLocale('zh-Hans' as LocalesValues)).toBe('zh_CN');
    expect(getOgLocale('zh-Hant' as LocalesValues)).toBe('zh_TW');
    expect(getOgLocale('zh-Hant-HK' as LocalesValues)).toBe('zh_HK');
  });

  it('should use the codes specific to Open Graph', () => {
    expect(getOgLocale(Locales.ARABIC)).toBe('ar_AR');
    expect(getOgLocale('es-419' as LocalesValues)).toBe('es_LA');
  });

  it('should never return a numeric region', () => {
    expect(getOgLocale('en-001' as LocalesValues)).toBe('en_US');
    expect(getOgLocale('eo' as LocalesValues)).toBe('eo_EO');
  });

  it('should normalize the separator and the case', () => {
    expect(getOgLocale('en_gb' as LocalesValues)).toBe('en_GB');
  });

  it('should fall back to en_US without a valid locale', () => {
    expect(getOgLocale(undefined)).toBe('en_US');
    expect(getOgLocale('not a locale' as LocalesValues)).toBe('en_US');
  });

  it('should return language_TERRITORY for every Intlayer locale', () => {
    for (const locale of Object.values(Locales)) {
      expect(getOgLocale(locale as LocalesValues)).toMatch(
        /^[a-z]{2,3}_[A-Z]{2,3}$/
      );
    }
  });
});
