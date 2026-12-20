import { describe, expect, it } from 'bun:test';
import type { Dictionary } from '@intlayer/types/dictionary';
import { getStableContentKeys } from './getStableContentKeys';

const createDictionary = (
  content: Record<string, unknown>,
  locale?: string
): Dictionary => ({ key: 'page', content, locale }) as unknown as Dictionary;

const getRenamedKeys = (
  extractedContent: Record<string, string>,
  dictionaries: Dictionary[],
  unavailableKeys: string[] = []
) =>
  Object.fromEntries(
    getStableContentKeys(
      extractedContent,
      dictionaries,
      'en',
      new Set(unavailableKeys)
    )
  );

describe('getStableContentKeys', () => {
  it('renames nothing without a stored declaration', () => {
    expect(getRenamedKeys({ save: 'Save', save1: 'Save!' }, [])).toEqual({});
  });

  it('reads the source text through insertion and translation nodes', () => {
    const translation = {
      nodeType: 'translation',
      translation: { en: 'Hello {{name}}', fr: 'Bonjour {{name}}' },
    };

    expect(
      getRenamedKeys({ helloName: 'Hello {{name}}' }, [
        createDictionary({
          greeting: { nodeType: 'insertion', insertion: translation },
        }),
      ])
    ).toEqual({ helloName: 'greeting' });
  });

  it('ignores the files of the other locales', () => {
    expect(
      getRenamedKeys({ save: 'Save' }, [
        createDictionary({ other: 'Save' }, 'fr'),
        createDictionary({ action: 'Save' }, 'en'),
      ])
    ).toEqual({ save: 'action' });
  });

  it('moves a new text off the field of a stored one', () => {
    expect(
      getRenamedKeys({ save: 'Save!', save1: 'Save' }, [
        createDictionary({ save: 'Save' }),
      ])
    ).toEqual({ save: 'save1', save1: 'save' });
  });

  it('keeps the field of an edited text, whose translations are reviewed', () => {
    expect(
      getRenamedKeys({ save: 'Save!' }, [createDictionary({ save: 'Save' })])
    ).toEqual({});
  });

  it('never gives a new text an unavailable name', () => {
    expect(getRenamedKeys({ save: 'Save' }, [], ['save'])).toEqual({
      save: 'save1',
    });
  });
});
