import { describe, expectTypeOf, it } from 'bun:test';
import { html, insert, md } from '@intlayer/core/transpiler';
import type { ReactNode } from 'react';
import { getDictionary, type IntlayerNode } from '../src';

describe('content nodes in the `$` form (React)', () => {
  it('types insertion, markdown and html nodes', () => {
    const { greeting, article, banner } = getDictionary({
      key: 'content-nodes',
      content: {
        greeting: insert('Hi {{name}}'),
        article: md('# Title'),
        banner: html('<b>Bold</b>'),
      },
    });

    expectTypeOf(greeting).parameter(0).toHaveProperty('name');
    expectTypeOf(greeting({ name: 'Ada' })).toEqualTypeOf<
      IntlayerNode<string>
    >();
    expectTypeOf(article.use).returns.toEqualTypeOf<ReactNode>();
    expectTypeOf(article.metadata).not.toBeNever();
    expectTypeOf(banner.use).returns.toEqualTypeOf<ReactNode>();
  });
});
