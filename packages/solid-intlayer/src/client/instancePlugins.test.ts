import { describe, expect, it } from 'bun:test';
import { getPlugins } from '../plugins';
import { createInstancePlugins } from './instancePlugins';

describe('createInstancePlugins', () => {
  it('copies the shared plugins of a locale, once per instance', () => {
    const getInstancePlugins = createInstancePlugins();
    const ownPlugins = getInstancePlugins('en');

    expect(ownPlugins).not.toBe(getPlugins('en'));
    expect(ownPlugins).toEqual(getPlugins('en'));
    expect(getInstancePlugins('en')).toBe(ownPlugins);
  });

  it('never shares a plugin set between two instances', () => {
    expect(createInstancePlugins()('en')).not.toBe(
      createInstancePlugins()('en')
    );
  });
});
