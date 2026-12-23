import { afterEach, describe, expect, it } from 'bun:test';
import { getPlugins } from '../plugins';
import { createInstancePlugins } from './instancePlugins';

const TEXT_ONLY_FLAGS = [
  'INTLAYER_EDITOR_ENABLED',
  'INTLAYER_NODE_TYPE_MARKDOWN',
  'INTLAYER_NODE_TYPE_HTML',
  'INTLAYER_NODE_TYPE_SOLID_NODE',
];

describe('createInstancePlugins', () => {
  const initialEnvironment = { ...process.env };

  afterEach(() => {
    process.env = { ...initialEnvironment };
  });

  it('shares the plugins when no content builds an element', () => {
    for (const flag of TEXT_ONLY_FLAGS) process.env[flag] = 'false';

    expect(createInstancePlugins()('en')).toBe(getPlugins('en'));
  });

  it.each(TEXT_ONLY_FLAGS)('copies them when %s is in use', (usedFlag) => {
    for (const flag of TEXT_ONLY_FLAGS) {
      if (flag !== usedFlag) process.env[flag] = 'false';
    }

    expect(createInstancePlugins()('en')).not.toBe(getPlugins('en'));
  });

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
