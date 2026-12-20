import { describe, expect, it, vi } from 'bun:test';

vi.mock('@intlayer/editor/isEnabled', () => ({ isEnabled: false }));

import { ContentSelector } from './ContentSelector';

describe('ContentSelector with the editor off', () => {
  it('returns null rather than undefined without children (React < 18)', () => {
    expect(ContentSelector({ dictionaryKey: 'key', keyPath: [] })).toBeNull();
  });

  it('returns its children unwrapped', () => {
    expect(
      ContentSelector({ dictionaryKey: 'key', keyPath: [], children: 'text' })
    ).toBe('text');
  });
});
