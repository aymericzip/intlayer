// @vitest-environment node
import { describe, expect, it } from 'bun:test';
import type { Dictionary, LocalDictionaryId } from '@intlayer/types/dictionary';
import {
  getModifiedDictionaries,
  isDictionaryEdited,
  markClearedFields,
  mergeDictionaryEdits,
} from './dictionaryEdits';

const createDictionary = (key: string, content: unknown): Dictionary =>
  ({
    key,
    localId: `${key}::local::/${key}.content.ts` as LocalDictionaryId,
    content,
  }) as Dictionary;

describe('isDictionaryEdited', () => {
  it('is false without an edit', () => {
    expect(isDictionaryEdited(undefined, createDictionary('a', 'x'))).toBe(
      false
    );
  });

  it('is false when the edit matches the saved dictionary', () => {
    expect(
      isDictionaryEdited(createDictionary('a', 'x'), createDictionary('a', 'x'))
    ).toBe(false);
  });

  it('is true when the content differs', () => {
    expect(
      isDictionaryEdited(createDictionary('a', 'y'), createDictionary('a', 'x'))
    ).toBe(true);
  });
});

describe('isDictionaryEdited with partial edits', () => {
  it('ignores an edited content put back to its saved value', () => {
    expect(
      isDictionaryEdited(
        { content: 'x' } as unknown as Dictionary,
        createDictionary('a', 'x')
      )
    ).toBe(false);
  });

  it('is true when the partial edit changes the content', () => {
    expect(
      isDictionaryEdited(
        { content: 'y' } as unknown as Dictionary,
        createDictionary('a', 'x')
      )
    ).toBe(true);
  });
});

describe('mergeDictionaryEdits', () => {
  it('applies the edits over the saved dictionary', () => {
    const original = { ...createDictionary('a', 'x'), id: 'remote-id' };

    expect(
      mergeDictionaryEdits(original, createDictionary('a', 'y'))
    ).toMatchObject({ id: 'remote-id', content: 'y' });
  });

  it('returns the edit when nothing is saved yet', () => {
    const edited = createDictionary('a', 'y');

    expect(mergeDictionaryEdits(undefined, edited)).toBe(edited);
  });
});

describe('getModifiedDictionaries', () => {
  it('lists only the dictionaries that differ', () => {
    const unchanged = createDictionary('a', 'x');
    const changed = createDictionary('b', 'y');
    const created = createDictionary('c', 'z');
    const originals = {
      [unchanged.localId!]: unchanged,
      [changed.localId!]: createDictionary('b', 'x'),
    };

    const modified = getModifiedDictionaries(
      {
        [unchanged.localId!]: unchanged,
        [changed.localId!]: changed,
        [created.localId!]: created,
      },
      originals
    );

    expect(modified.map(({ localId }) => localId)).toEqual([
      changed.localId,
      created.localId,
    ]);
    expect(modified[1]?.originalDictionary).toBeUndefined();
    expect(modified[1]?.dictionaryToSave).toBe(created);
  });

  it('is empty without edits', () => {
    expect(getModifiedDictionaries(undefined, {})).toEqual([]);
  });
});

describe('markClearedFields', () => {
  const dictionary = { ...createDictionary('a', 'x'), variant: undefined };

  it('sends the emptied fields of a CMS dictionary as null', () => {
    const marked = markClearedFields({ ...dictionary, id: 'remote-id' });

    expect(marked).toHaveProperty('variant', null);
    expect(marked).not.toHaveProperty('item');
  });

  it('leaves a dictionary the CMS does not store untouched', () => {
    expect(markClearedFields(dictionary)).toBe(dictionary);
  });
});
