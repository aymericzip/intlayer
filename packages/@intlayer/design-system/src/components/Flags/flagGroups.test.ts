import { describe, expect, it } from 'bun:test';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { flagFileByLocale, UNKNOWN_FLAG_FILE } from './flagFiles';
import { FLAG_GROUP_COUNT, getFlagGroupLocales } from './getFlagGroupLocales';
import { flagGroupIndexByFile, flagGroupLoaders } from './groups';

/** Folder holding the flag SVG files. */
const FLAGS_DIRECTORY = dirname(fileURLToPath(import.meta.url));

/** Flags a `LanguageSection` row shows. */
const FLAGS_PER_ROW = 15;

describe('flag groups', () => {
  it('hold an existing SVG for every locale and the unknown flag', () => {
    const flagFiles = new Set([
      ...Object.values(flagFileByLocale),
      UNKNOWN_FLAG_FILE,
    ]);

    for (const flagFile of flagFiles) {
      expect(existsSync(join(FLAGS_DIRECTORY, `${flagFile}.svg`))).toBe(true);
      expect(flagGroupIndexByFile[flagFile]).toBeTypeOf('number');
    }
  });

  it('export exactly the flags the index assigns to them', async () => {
    const groupModules = await Promise.all(
      flagGroupLoaders.map((loadFlagGroup) => loadFlagGroup())
    );

    groupModules.forEach(({ flagGroup }, groupIndex) => {
      const indexedFlagFiles = Object.entries(flagGroupIndexByFile)
        .filter(([, flagGroupIndex]) => flagGroupIndex === groupIndex)
        .map(([flagFile]) => flagFile);

      expect(Object.keys(flagGroup).sort()).toEqual(indexedFlagFiles.sort());
    });
  });

  it('split the locales so each group fills a LanguageSection row', () => {
    const groupLocales = Array.from({ length: FLAG_GROUP_COUNT }, (_, index) =>
      getFlagGroupLocales(index)
    );

    for (const locales of groupLocales) {
      expect(locales.length).toBeGreaterThanOrEqual(FLAGS_PER_ROW);
    }

    expect(groupLocales.flat().sort()).toEqual(
      Object.keys(flagFileByLocale).sort()
    );
  });
});
