import { describe, expect, it } from 'bun:test';
import type { Dictionary } from '@intlayer/types';
import * as Locales from '@intlayer/types/locales';
import { collectContentFields } from './contentFields';

const { ENGLISH, FRENCH, SPANISH } = Locales;
const locales = [ENGLISH, FRENCH, SPANISH];

const collect = (dictionaries: Pick<Dictionary, 'content' | 'locale'>[]) =>
  collectContentFields(dictionaries, locales, ENGLISH);

describe('collectContentFields', () => {
  it('shows the default locale and lists the missing ones', () => {
    expect(
      collect([{ content: { title: { $t: { fr: 'Titre', en: 'Title' } } } }])
    ).toEqual([
      {
        fieldPath: ['title'],
        filePath: undefined,
        text: 'Title',
        missingLocales: [SPANISH],
      },
    ]);
  });

  it('merges the per-locale declarations of a field', () => {
    const [field] = collect([
      { locale: FRENCH, content: { title: 'Titre' } },
      { locale: ENGLISH, content: { title: 'Title' } },
    ]);

    expect(field).toMatchObject({ text: 'Title', missingLocales: [SPANISH] });
  });

  it('reports nothing missing on a field that is not translated', () => {
    expect(collect([{ content: { brand: 'Intlayer' } }])).toMatchObject([
      { text: 'Intlayer', missingLocales: [] },
    ]);
  });
});
