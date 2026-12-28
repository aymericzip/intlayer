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

  it('edits a script without running it', async () => {
    const render = (fileContent: string) =>
      renderMessageFile(
        { key: 'nav', locale: 'fr' as Locale, content: { home: 'Accueil' } },
        { ...format, splitKeys: true },
        { filePath: 'messages/fr.ts', fileContent, defaultLocale: 'en' }
      );

    expect(
      await render("export default { nav: { home: 'Home' } } as const;\n")
    ).toBe("export default { nav: { home: 'Accueil' } } as const;\n");
    await expect(
      render("import nav from './nav';\n\nexport default { nav };\n")
    ).rejects.toThrow('`nav` is computed by code');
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
  it('accepts JSON, PO and scripts', () => {
    expect(
      ['a/en.json', 'a/en.po', 'a/en.ts', 'a/en.md'].map(isMessageFilePath)
    ).toEqual([true, true, true, false]);
  });
});
