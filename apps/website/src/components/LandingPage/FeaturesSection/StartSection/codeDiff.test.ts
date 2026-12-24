import { describe, expect, it } from 'bun:test';
import { getCodeDiff } from './codeDiff';

describe('getCodeDiff', () => {
  it('shows the removed lines before the ones replacing them', () => {
    expect(getCodeDiff('a\nb\nc\nd', 'a\nx\ny\nd')).toBe(
      ' a\n-b\n-c\n+x\n+y\n d'
    );
  });

  it('keeps a line that only moves to another indentation', () => {
    expect(getCodeDiff('<p>', '(\n  <p>\n)')).toBe('+(\n   <p>\n+)');
  });
});
