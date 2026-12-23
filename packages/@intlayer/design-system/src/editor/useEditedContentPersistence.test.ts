import { describe, expect, it } from 'bun:test';
import { parsePersistedEdits } from './useEditedContentPersistence';

describe('parsePersistedEdits', () => {
  it('converts the edits left by a v9 editor', async () => {
    const persistedState = JSON.stringify({
      home: {
        content: {
          title: { nodeType: 'translation', translation: { en: 'Hi' } },
        },
      },
      about: { content: { title: { $t: { en: 'Hello' } } } },
    });

    expect(await parsePersistedEdits(persistedState)).toEqual({
      home: { content: { title: { $t: { en: 'Hi' } } } },
      about: { content: { title: { $t: { en: 'Hello' } } } },
    } as never);
  });

  it('keeps v10 edits as they are', async () => {
    const edits = { home: { content: { $$price: 5 } } };

    expect(await parsePersistedEdits(JSON.stringify(edits))).toEqual(
      edits as never
    );
  });
});
