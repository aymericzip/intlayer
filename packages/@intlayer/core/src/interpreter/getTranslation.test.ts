import { describe, expect, it } from 'bun:test';
import type {
  LocalesValues,
  StrictModeLocaleMap,
} from '@intlayer/types/module_augmentation';
import { getTranslation } from './getTranslation';

/** Loosely typed locale map, since the test locales are not augmented. */
const localeMap = <Content>(content: Record<string, Content>) =>
  content as unknown as StrictModeLocaleMap<Content>;

const asLocale = (locale: string) => locale as LocalesValues;

describe('getTranslation', () => {
  it('returns the string of the exact locale', () => {
    expect(
      getTranslation(localeMap({ en: 'Hello', fr: 'Bonjour' }), asLocale('fr'))
    ).toBe('Bonjour');
  });

  it('falls back to the generic locale, then to the fallback', () => {
    const content = localeMap({ en: 'Hello', fr: 'Bonjour' });

    expect(getTranslation(content, asLocale('fr-CA'))).toBe('Bonjour');
    expect(getTranslation(content, asLocale('es'), asLocale('en'))).toBe(
      'Hello'
    );
  });

  it('deep merges a partial object with its fallback', () => {
    const content = localeMap<{ title: string; subtitle?: string }>({
      en: { title: 'Title', subtitle: 'Subtitle' },
      fr: { title: 'Titre' },
    });

    expect(getTranslation(content, asLocale('fr'), asLocale('en'))).toEqual({
      title: 'Titre',
      subtitle: 'Subtitle',
    });
  });

  it('keeps the forms of a choice node of the locale only', () => {
    const japaneseClicks = {
      $enu: { '1': 'まだありません', fallback: '{{count}} 回' },
    };
    const content = localeMap<{ clicks: object; title?: string }>({
      en: {
        title: 'Title',
        clicks: {
          $enu: { '0': 'None', '1': 'One', fallback: 'Many' },
        },
      },
      ja: { clicks: japaneseClicks },
    });

    expect(getTranslation(content, asLocale('ja'), asLocale('en'))).toEqual({
      title: 'Title',
      clicks: japaneseClicks,
    });
  });

  it('returns a complete translation as-is instead of copying it', () => {
    const french = { title: 'Titre', nested: { subtitle: 'Sous-titre' } };
    const content = localeMap<typeof french>({
      en: { title: 'Title', nested: { subtitle: 'Subtitle' } },
      fr: french,
    });

    expect(getTranslation(content, asLocale('fr'), asLocale('en'))).toBe(
      french
    );
  });

  it('copies only the branches the fallback completes', () => {
    const french = { header: { title: 'Titre' }, footer: { note: 'Note' } };
    const content = localeMap<{
      header: { title: string; subtitle?: string };
      footer: { note: string };
    }>({
      en: {
        header: { title: 'Title', subtitle: 'Subtitle' },
        footer: { note: 'Note' },
      },
      fr: french,
    });

    const result = getTranslation(content, asLocale('fr'), asLocale('en'));

    expect(result.header).toEqual({ title: 'Titre', subtitle: 'Subtitle' });
    expect(result.footer).toBe(french.footer);
    expect(french.header).toEqual({ title: 'Titre' });
  });

  it('returns the content of a locale that is its own fallback as-is', () => {
    const english = { title: 'Title' };
    const list = ['a', 'b'];

    expect(
      getTranslation(
        localeMap<typeof english>({ en: english, fr: { title: 'Titre' } }),
        asLocale('en'),
        asLocale('en')
      )
    ).toBe(english);
    expect(getTranslation(localeMap({ en: list }), asLocale('en'))).toBe(list);
  });

  it('still merges the generic locale into a regional one', () => {
    const content = localeMap<{ title?: string; subtitle: string }>({
      en: { title: 'Title', subtitle: 'Subtitle' },
      'en-GB': { subtitle: 'Subtitle (GB)' },
    });

    expect(
      getTranslation(content, asLocale('en-GB'), asLocale('en-GB'))
    ).toEqual({ title: 'Title', subtitle: 'Subtitle (GB)' });
  });

  it('returns undefined when no candidate exists', () => {
    expect(
      getTranslation(localeMap({ en: 'Hello' }), asLocale('fr'))
    ).toBeUndefined();
  });

  it('never merges two node types, nor the path of another nested node', () => {
    const content = localeMap<unknown>({
      en: { body: { $html: '<b>Hi</b>' }, link: { $nest: 'b', $path: 'x' } },
      fr: { body: { $md: '**Salut**' }, link: { $nest: 'a' } },
    });

    expect(getTranslation(content, asLocale('fr'), asLocale('en'))).toEqual({
      body: { $md: '**Salut**' },
      link: { $nest: 'a' },
    });
  });
});
