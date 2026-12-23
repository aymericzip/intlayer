import { describe, expect, it } from 'bun:test';
import {
  getStepIndex,
  getStepRange,
  SCHEMA_CODE,
  SCHEMA_STEPS,
} from './schemaExample';

describe('getStepRange', () => {
  it('finds the lines of every step', () => {
    const lines = SCHEMA_CODE.split('\n');

    for (const { key, code } of SCHEMA_STEPS) {
      const { firstLine, lineCount } = getStepRange(key);

      expect(lines.slice(firstLine, firstLine + lineCount).join('\n')).toBe(
        code
      );
    }
  });
});

describe('getStepIndex', () => {
  it('stays within the steps', () => {
    expect(getStepIndex(-0.2)).toBe(0);
    expect(getStepIndex(0)).toBe(0);
    expect(getStepIndex(0.5)).toBe(3);
    expect(getStepIndex(1)).toBe(SCHEMA_STEPS.length - 1);
  });
});
