import { describe, expect, it, vi } from 'bun:test';
import * as NodeTypes from '@intlayer/types/nodeType';

const mockConfig = vi.hoisted(() => ({
  editor: { enabled: false },
  internationalization: { defaultLocale: 'en', locales: ['en'] },
}));

vi.mock('@intlayer/config/built', () => ({
  ...mockConfig,
  default: mockConfig,
}));

import { getDictionary } from './getDictionary';

const getMarkdownNode = (key: string): any =>
  (
    getDictionary(
      {
        key,
        content: {
          body: {
            nodeType: NodeTypes.MARKDOWN,
            [NodeTypes.MARKDOWN]: '---\ntitle: Hello\n---\n# Body',
          },
        },
      } as any,
      'en'
    ) as any
  ).body;

describe('markdown node metadata', () => {
  it('renders a metadata value, not the markdown it comes from', () => {
    const title = getMarkdownNode('markdown-render').metadata.title;

    expect(title.render()).toBe('Hello');
    expect(String(title)).toBe('Hello');
  });
});
