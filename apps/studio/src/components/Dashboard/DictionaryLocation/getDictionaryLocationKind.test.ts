import { describe, expect, it } from 'bun:test';
import { getDictionaryLocationKind } from './getDictionaryLocationKind';

describe('getDictionaryLocationKind', () => {
  it('keeps local and hybrid', () => {
    expect(getDictionaryLocationKind('local')).toBe('local');
    expect(getDictionaryLocationKind('hybrid')).toBe('hybrid');
  });

  it('falls back to remote for remote, plugin and unset', () => {
    expect(getDictionaryLocationKind('remote')).toBe('remote');
    expect(getDictionaryLocationKind('plugin')).toBe('remote');
    expect(getDictionaryLocationKind(undefined)).toBe('remote');
  });
});
