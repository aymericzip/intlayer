import { describe, expect, it } from 'bun:test';
import type { Locale } from '@intlayer/types/allLocales';
import type { MessageFileFormat } from '@intlayer/types/dictionary';
import { isMessageFilePath, renderMessageFile } from './renderMessageFile';

const format: MessageFileFormat = {
  syntax: 'icu',
  splitKeys: 'key-prefix',
  hasTagSyntax: true,
  canQuoteHash: true,
};

describe('renderMessageFile', () => {
  it('writes the locale of the file only, and keeps the rest', async () => {
    const fileContent = '{\n  "nav.home": "Home",\n  "hero.title": "Hi"\n}\n';

    expect(
      await renderMessageFile(
        {
          key: 'nav',
          locale: 'en' as Locale,
          content: { home: { $t: { en: 'Start', fr: 'Accueil' } } },
        },
        format,
        { filePath: 'messages/en.json', fileContent, defaultLocale: 'en' }
      )
    ).toBe(fileContent.replace('Home', 'Start'));
  });

  it('creates a file', async () => {
    const fileContent = await renderMessageFile(
      { key: 'nav', locale: 'fr' as Locale, content: { home: 'Accueil' } },
      { ...format, splitKeys: true },
      { filePath: 'messages/fr.json', defaultLocale: 'en' }
    );

    expect(JSON.parse(fileContent)).toEqual({ nav: { home: 'Accueil' } });
  });

  it('refuses a malformed file', async () => {
    await expect(
      renderMessageFile(
        { key: 'nav', locale: 'en' as Locale, content: {} },
        format,
        { filePath: 'en.json', fileContent: '{', defaultLocale: 'en' }
      )
    ).rejects.toThrow();
  });
});

describe('isMessageFilePath', () => {
  it('only accepts JSON and PO', () => {
    expect(['a/en.json', 'a/en.po', 'a/en.ts'].map(isMessageFilePath)).toEqual([
      true,
      true,
      false,
    ]);
  });
});
