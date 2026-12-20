import { describe, expect, it } from 'bun:test';
import { DEFAULT_VIEW_MODE, parseViewMode } from '#utils/viewMode';

describe('parseViewMode', () => {
  it('keeps valid values', () => {
    expect(parseViewMode('grid')).toBe('grid');
    expect(parseViewMode('list')).toBe('list');
  });

  it('falls back to list for anything else (stale or tampered storage)', () => {
    expect(DEFAULT_VIEW_MODE).toBe('list');
    expect(parseViewMode('cards')).toBe('list');
    expect(parseViewMode(null)).toBe('list');
    expect(parseViewMode(undefined)).toBe('list');
  });
});
