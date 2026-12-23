import { describe, expect, it } from 'bun:test';
import { getDictionaryModeOverrides } from './getDictionaryModeOverrides';

describe('getDictionaryModeOverrides', () => {
  it('keeps the dictionaries whose mode differs from the default', () => {
    expect(
      getDictionaryModeOverrides(
        [
          { key: 'inherited' },
          { key: 'same', importMode: 'dynamic' },
          { key: 'bundled', importMode: 'static' },
          { key: 'remote', importMode: 'fetch' },
        ],
        'dynamic'
      )
    ).toEqual({ bundled: 'static', remote: 'fetch' });
  });

  it('is empty when every dictionary follows the default', () => {
    expect(
      getDictionaryModeOverrides(
        [{ key: 'about' }, { key: 'home', importMode: 'static' }],
        'static'
      )
    ).toEqual({});
  });
});
