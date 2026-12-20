import { describe, expect, it } from 'bun:test';
import { fillPromptTemplate } from './fillPromptTemplate';

describe('fillPromptTemplate', () => {
  it('replaces every occurrence of a placeholder', () => {
    expect(
      fillPromptTemplate('Into {{locale}} only. Return {{locale}}.', {
        locale: 'fr: French',
      })
    ).toBe('Into fr: French only. Return fr: French.');
  });

  it('keeps replacement patterns and placeholders found in values verbatim', () => {
    expect(
      fillPromptTemplate('{{code}} / {{locale}}', {
        code: "text.replace(/a/, '$&-$1') // {{locale}}",
        locale: 'fr',
      })
    ).toBe("text.replace(/a/, '$&-$1') // {{locale}} / fr");
  });

  it('leaves unknown placeholders untouched', () => {
    expect(fillPromptTemplate('{{unknown}}', {})).toBe('{{unknown}}');
  });
});
