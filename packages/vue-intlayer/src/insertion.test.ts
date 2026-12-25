import { afterEach, describe, expect, it, vi } from 'bun:test';
import { getContent } from '@intlayer/core/interpreter';
import { insert } from '@intlayer/core/transpiler';
import { h, type VNode } from 'vue';

const mockConfig = vi.hoisted(() => ({
  editor: { enabled: false },
  internationalization: { defaultLocale: 'en', locales: ['en'] },
}));

vi.mock('@intlayer/config/built', () => ({
  ...mockConfig,
  default: mockConfig,
}));

import { getPlugins } from './plugins';

describe('insertion of VNodes', () => {
  afterEach(() => {
    mockConfig.editor.enabled = false;
  });

  it('follows the order of the template, not the one of the values', () => {
    const plugins = getPlugins('en');
    const insertValues = getContent(
      insert('x {{second}} y {{first}} z {{first}}'),
      { dictionaryKey: 'test', keyPath: [], plugins },
      plugins
    ) as unknown as (values: Record<string, VNode>) => VNode;
    const first = h('i');
    const second = h('b');

    expect(insertValues({ first, second }).children).toEqual([
      'x ',
      second,
      ' y ',
      first,
      ' z ',
      first,
    ]);
  });

  it('wraps the whole sentence in one editor selector', () => {
    mockConfig.editor.enabled = true;
    const plugins = getPlugins('en');
    const insertValues = getContent(
      insert('Running in {{framework}}'),
      { dictionaryKey: 'test', keyPath: [], plugins },
      plugins
    ) as unknown as (values: Record<string, VNode>) => VNode;
    const framework = h('span', 'Vue');
    const selector = insertValues({ framework });

    expect(selector.props).toEqual({
      dictionaryKey: 'test',
      keyPath: [{ type: 'insertion' }],
    });

    const { default: renderSentence } = selector.children as unknown as {
      default: () => VNode;
    };

    expect(renderSentence().children).toEqual(['Running in ', framework]);
    // Vue writes the VNodes it mounts in this array
    expect(renderSentence().children).not.toBe(renderSentence().children);
  });
});
