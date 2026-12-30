import { describe, expect, it } from 'bun:test';
import type { Locale } from '@intlayer/types/allLocales';
import type { GlossaryTerm } from '@intlayer/types/config';
import { createTranslationMemory } from './translationMemory';

const FR = 'fr' as Locale;

const createMemory = (
  dictionaries: Record<string, Record<string, [string, string]>>,
  { stalePaths = [] as string[], glossary = [] as GlossaryTerm[] } = {}
) => {
  const memory = createTranslationMemory(glossary);

  for (const [localId, pairs] of Object.entries(dictionaries)) {
    const entries = Object.entries(pairs);

    memory.add({
      localId,
      locale: FR,
      sourceTexts: new Map(entries.map(([path, [source]]) => [path, source])),
      targetTexts: new Map(entries.map(([path, [, target]]) => [path, target])),
      stalePaths,
    });
  }

  return (text: string, localId = 'new', path = 'label') =>
    memory.find({ localId, locale: FR, path, text });
};

describe('createTranslationMemory', () => {
  it('finds the translation of the same text', () => {
    const find = createMemory({ home: { title: ['Projects', 'Projets'] } });

    expect(find('Projects')).toBe('Projets');
    expect(find('projects')).toBeUndefined();
  });

  it('leaves a text translated in several ways to the AI', () => {
    const find = createMemory({
      home: { action: ['Open', 'Ouvrir'] },
      ticket: { status: ['Open', 'Ouvert'] },
    });

    expect(find('Open')).toBeUndefined();
    // Its own translation is still the right one
    expect(find('Open', 'ticket', 'status')).toBe('Ouvert');
  });

  it('ignores the stale translations and the untranslated copies', () => {
    expect(
      createMemory(
        { home: { title: ['Projects', 'Dossiers'] } },
        { stalePaths: ['title'] }
      )('Projects')
    ).toBeUndefined();
    expect(
      createMemory({ home: { title: ['Projects', 'Projects'] } })('Projects')
    ).toBeUndefined();
  });

  it('ignores a translation that does not follow the glossary', () => {
    const glossary = [
      { term: 'Workspace', translations: { fr: 'Espace de travail' } },
    ] as GlossaryTerm[];
    const find = createMemory(
      {
        home: {
          old: ['Delete the workspace', 'Supprimer le projet'],
          right: ['Open the workspace', "Ouvrir l'espace de travail"],
        },
      },
      { glossary }
    );

    expect(find('Delete the workspace')).toBeUndefined();
    expect(find('Open the workspace')).toBe("Ouvrir l'espace de travail");
  });
});
