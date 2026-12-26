import { describe, expect, it } from 'bun:test';
import { getTranslationChanges } from './getTranslationChanges';

const content = {
  title: { $t: { en: 'Home', fr: 'Accueil' } },
  items: [{ $md: { $t: { en: '# A', fr: '# A' } } }],
  link: '/home',
};

describe('getTranslationChanges', () => {
  it('reports nothing for the same content, whatever the key order', () => {
    expect(
      getTranslationChanges(content, {
        link: '/home',
        items: content.items,
        title: { $t: { fr: 'Accueil', en: 'Home' } },
      })
    ).toEqual({ locales: [], isStructureChanged: false });
  });

  it('lists changed, added and removed translations, nested ones included', () => {
    expect(
      getTranslationChanges(content, {
        ...content,
        title: { $t: { en: 'Home', es: 'Inicio' } },
        items: [{ $md: { $t: { en: '# B', fr: '# A' } } }],
      })
    ).toEqual({ locales: ['fr', 'es', 'en'], isStructureChanged: false });
  });

  it.each([
    ['a shared value', { ...content, link: '/' }],
    ['an added field', { ...content, extra: 'x' }],
    ['an added translated field', { ...content, extra: { $t: { fr: 'x' } } }],
    ['a removed field', { title: content.title, items: content.items }],
    ['a removed item', { ...content, items: [] }],
    ['a retyped field', { ...content, title: 'Home' }],
  ])('reports %s as a structure change', (_name, next) => {
    expect(getTranslationChanges(content, next).isStructureChanged).toBe(true);
  });
});
