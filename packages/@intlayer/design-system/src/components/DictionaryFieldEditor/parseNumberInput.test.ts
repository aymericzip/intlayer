// @vitest-environment node
import { describe, expect, it } from 'bun:test';
import { parseNumberInput } from './parseNumberInput';

describe('parseNumberInput', () => {
  it('parses the number an input holds', () => {
    expect(parseNumberInput('6.5')).toBe(6.5);
    expect(parseNumberInput(0)).toBe(0);
  });

  it('ignores a cleared input instead of reading it as zero', () => {
    expect(parseNumberInput('')).toBeUndefined();
    expect(parseNumberInput('  ')).toBeUndefined();
    expect(parseNumberInput('abc')).toBeUndefined();
  });
});
