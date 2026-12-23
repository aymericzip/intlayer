import { describe, expect, it } from 'bun:test';
import { applyFieldEdit, removeSavedEdits } from './recordEdits';

describe('removeSavedEdits', () => {
  it('keeps only what was edited while the save was running', () => {
    const savedEdits = { title: { en: 'First' }, price: 5 };
    const title = { name: 'title', translatable: {} } as Parameters<
      typeof applyFieldEdit
    >[1];

    expect(removeSavedEdits(savedEdits, savedEdits)).toEqual({});
    expect(
      removeSavedEdits(
        applyFieldEdit(savedEdits, title, { en: 'Second' }, { en: 'Saved' }),
        savedEdits
      )
    ).toEqual({ title: { en: 'Second' } });
  });
});
