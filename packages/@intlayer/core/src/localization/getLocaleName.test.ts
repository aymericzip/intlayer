import { describe, expect, it } from 'bun:test';
import * as Locales from '@intlayer/types/locales';
import { getLocaleName } from './getLocaleName';

describe('getLocaleName', () => {
  it('should return the locale name in its own language by default', () => {
    expect(getLocaleName(Locales.ENGLISH)).toBe('English');
    expect(getLocaleName(Locales.FRENCH)).toBe('Français');
  });

  it('should return the locale name in a target language', () => {
    expect(getLocaleName(Locales.ENGLISH, Locales.FRENCH)).toBe('Anglais');
    expect(getLocaleName(Locales.FRENCH, Locales.ENGLISH)).toBe('French');
  });

  it('should handle region-specific locales', () => {
    expect(getLocaleName(Locales.ENGLISH_UNITED_STATES, Locales.ENGLISH)).toBe(
      'American English'
    );
  });

  // V8 returns "русский" and JavaScriptCore "Русский": both must render the same
  it('should start with an upper-case letter on every engine', () => {
    expect(getLocaleName(Locales.RUSSIAN)).toBe('Русский');
    expect(getLocaleName(Locales.UKRAINIAN)).toBe('Українська');
    expect(getLocaleName(Locales.SPANISH)).toBe('Español');
    expect(getLocaleName(Locales.ITALIAN)).toBe('Italiano');
    expect(getLocaleName(Locales.PORTUGUESE)).toBe('Português');
    expect(getLocaleName(Locales.ENGLISH, Locales.RUSSIAN)).toBe('Английский');
  });

  it('should use the casing rules of the target locale', () => {
    // Azerbaijani maps "i" to the dotted "İ", not "I"
    expect(getLocaleName(Locales.ENGLISH, Locales.AZERI_LATIN)).toBe('İngilis');
  });
});
