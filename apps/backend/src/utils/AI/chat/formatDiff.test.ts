import { describe, expect, it } from 'vitest';
import { formatDiff } from './formatDiff';

describe('formatDiff', () => {
  it('shows only the changed line of an update, with its context', () => {
    expect(formatDiff({ a: 1, b: 2, c: 3 }, { a: 1, b: 5, c: 3 })).toBe(
      [
        '  {',
        '    "a": 1,',
        '-   "b": 2,',
        '+   "b": 5,',
        '    "c": 3',
        '  }',
      ].join('\n')
    );
  });

  it('adds every line of a creation and removes every line of a deletion', () => {
    expect(formatDiff(undefined, { a: 1 })).toBe('+ {\n+   "a": 1\n+ }');
    expect(formatDiff({ a: 1 }, undefined)).toBe('- {\n-   "a": 1\n- }');
  });

  it('collapses the unchanged lines far from a change', () => {
    const before = Array.from({ length: 50 }, (_, index) => index);
    const lines = formatDiff(before, before.with(25, 999)).split('\n');

    expect(lines[0]).toBe('  …');
    expect(lines.at(-1)).toBe('  …');
    expect(lines).toHaveLength(10);
  });

  it('keeps separate changes apart', () => {
    const before = Array.from({ length: 50 }, (_, index) => index);
    const diff = formatDiff(before, before.with(5, 500).with(40, 400));

    expect(diff.match(/^- /gm)).toHaveLength(2);
    expect(diff.match(/^\+ /gm)).toHaveLength(2);
    expect(diff.match(/…/g)).toHaveLength(3);
  });
});
