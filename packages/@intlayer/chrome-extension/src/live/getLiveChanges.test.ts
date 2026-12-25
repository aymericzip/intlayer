import { describe, expect, it } from 'bun:test';
import { getLiveChanges } from './getLiveChanges';

describe('getLiveChanges', () => {
  it('names the changed flags, then the changed dictionaries', () => {
    expect(
      getLiveChanges(
        { flags: { beta: false, theme: 'a' }, dictionaries: { home: '1' } },
        { flags: { beta: true, theme: 'a' }, dictionaries: { home: '2' } }
      )
    ).toEqual(['beta', 'home']);
  });

  it('names added and removed keys', () => {
    expect(
      getLiveChanges(
        { dictionaries: { home: '1' } },
        { dictionaries: { about: '1' } }
      )
    ).toEqual(['home', 'about']);
  });

  it('names a flag once when its value and its rules change', () => {
    expect(
      getLiveChanges(
        { flags: { beta: false } },
        { flags: { beta: true }, flagDefinitions: { beta: { rules: [] } } }
      )
    ).toEqual(['beta']);
  });

  it('returns nothing for equal states', () => {
    expect(
      getLiveChanges({ flags: { beta: true } }, { flags: { beta: true } })
    ).toEqual([]);
  });
});
