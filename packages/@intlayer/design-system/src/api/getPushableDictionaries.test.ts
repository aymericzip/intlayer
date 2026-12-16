import { describe, expect, it } from 'bun:test';
import { getPushableDictionaries } from './getPushableDictionaries';

describe('getPushableDictionaries', () => {
  const dictionaries = [
    { key: 'remote', location: 'remote' as const },
    { key: 'hybrid', location: 'hybrid' as const },
    { key: 'local', location: 'local' as const },
    { key: 'custom', location: 'my-plugin' },
    { key: 'undeclared' },
  ];

  it('keeps remote, hybrid, custom and undeclared locations', () => {
    expect(getPushableDictionaries(dictionaries).map(({ key }) => key)).toEqual(
      ['remote', 'hybrid', 'custom', 'undeclared']
    );
  });

  it('applies the configured location to undeclared dictionaries', () => {
    expect(
      getPushableDictionaries(dictionaries, 'local').map(({ key }) => key)
    ).toEqual(['remote', 'hybrid', 'custom']);
  });
});
