import { describe, expect, it, vi } from 'bun:test';

vi.mock('@schemas/dictionary.schema', () => ({ DictionaryModel: {} }));
vi.mock('@services/database/databaseRecord.service', () => ({
  runTableVariantAction: vi.fn(),
}));
vi.mock('@services/dictionary.service', () => ({}));
vi.mock('@services/flag.service', () => ({}));
vi.mock('./experiment.service', () => ({}));

const { mergeVariantContent } = await import('./experimentPromotion.service');

describe('mergeVariantContent', () => {
  it('merges the overrides of the variant into the default content', () => {
    expect(
      mergeVariantContent(
        {
          title: {
            nodeType: 'translation',
            translation: { en: 'Hi', fr: 'Salut' },
          },
          label: 'Start',
        },
        { title: { translation: { en: 'Hurry' } } }
      )
    ).toEqual({
      title: {
        nodeType: 'translation',
        translation: { en: 'Hurry', fr: 'Salut' },
      },
      label: 'Start',
    });
  });

  it('replaces arrays and plain values', () => {
    expect(mergeVariantContent({ items: [1, 2] }, { items: [3] })).toEqual({
      items: [3],
    });
    expect(mergeVariantContent('a', undefined)).toBe('a');
  });
});
