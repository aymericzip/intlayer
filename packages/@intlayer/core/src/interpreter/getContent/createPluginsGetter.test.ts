import { describe, expect, it } from 'bun:test';
import { createPluginsGetter } from './getContent';
import { fallbackPlugin, type Plugins } from './plugins';

const createPlugin = (id: string): Plugins => ({
  id,
  canHandle: () => false,
  transform: (node) => node,
});

const textPlugin = createPlugin('text');
const rendererPlugin = createPlugin('renderer');

describe('createPluginsGetter', () => {
  it('runs the text plugin first and drops the disabled plugins', () => {
    const plugins = createPluginsGetter(textPlugin, [
      fallbackPlugin,
      rendererPlugin,
    ])('en');

    expect(plugins[0]).toBe(textPlugin);
    expect(plugins.at(-1)).toBe(rendererPlugin);
    expect(plugins).not.toContain(fallbackPlugin);
  });

  it('memoizes the array by locale, fallback and cache variant', () => {
    const getPlugins = createPluginsGetter(textPlugin, [rendererPlugin]);

    expect(getPlugins('en')).toBe(getPlugins('en', true));
    expect(getPlugins('en')).not.toBe(getPlugins('fr'));
    expect(getPlugins('en')).not.toBe(getPlugins('en', false));
    expect(getPlugins('en')).not.toBe(getPlugins('en', true, 'loaded'));
  });
});
