import { describe, expect, it } from 'bun:test';
import { formatShortId } from './shortId';

describe('formatShortId', () => {
  it('keeps the end of a long ID', () => {
    expect(formatShortId('6b20826bd2d4a52785a73729')).toBe('…85a73729');
  });

  it('leaves a short ID unchanged', () => {
    expect(formatShortId('abc123')).toBe('abc123');
  });
});
