import { describe, expect, it } from 'bun:test';
import { getInsertion } from './getInsertion';

describe('getInsertion', () => {
  it('inserts values, whitespace-tolerant', () => {
    expect(getInsertion('Hello {{name}}, {{ name }}!', { name: 'John' })).toBe(
      'Hello John, John!'
    );
  });

  it('reads i18next unescaped `{{- name}}` as `-name`', () => {
    expect(
      getInsertion('{{- name}} / {{-name}}', { '-name': '<b>' } as Record<
        string,
        string
      >)
    ).toBe('<b> / <b>');
  });

  it('replaces missing values with an empty string', () => {
    expect(getInsertion('Hello {{name}}!', {})).toBe('Hello !');
  });

  it('stays fast on an unclosed placeholder followed by many spaces', () => {
    const startTime = performance.now();

    getInsertion(`{{${' '.repeat(3000)}`, {});

    expect(performance.now() - startTime).toBeLessThan(500);
  });
});
