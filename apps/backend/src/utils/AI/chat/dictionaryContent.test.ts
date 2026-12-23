import { describe, expect, it } from 'bun:test';
import { prepareChatContent } from './dictionaryContent';

describe('prepareChatContent', () => {
  it('keeps a content written in the $ syntax', () => {
    expect(
      prepareChatContent({ title: { $t: { en: 'Hi', fr: 'Salut' } } })
    ).toEqual({ content: { title: { $t: { en: 'Hi', fr: 'Salut' } } } });
  });

  it('converts the v9 nodes the model may still write', () => {
    expect(
      prepareChatContent({
        title: { nodeType: 'translation', translation: { en: 'Hi' } },
      })
    ).toEqual({ content: { title: { $t: { en: 'Hi' } } } });
  });

  it('computes the fields of an insertion', () => {
    expect(
      prepareChatContent({ greeting: { $insert: 'Hi {{name}}' } })
    ).toEqual({
      content: { greeting: { $insert: 'Hi {{name}}', $fields: ['name'] } },
    });
  });

  it('sends the syntax errors back with their path', () => {
    const prepared = prepareChatContent({
      title: { $t: { en: 'Hi' }, subtitle: 'Mixed' },
    });

    expect(prepared.content).toBeUndefined();
    expect(prepared.error).toContain('content.title');
    expect(prepared.error).toContain('$ syntax');
  });
});
