import { describe, expect, it } from 'bun:test';
import { getContent } from '@intlayer/core/interpreter';
import { insert } from '@intlayer/core/transpiler';
import { h, type VNode } from 'vue';
import { getPlugins } from './plugins';

describe('insertion of VNodes', () => {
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
});
