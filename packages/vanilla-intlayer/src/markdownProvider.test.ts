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
import { compileMarkdown } from './markdown/compiler';
import { installIntlayerMarkdown } from './markdown/installIntlayerMarkdown';
import {
  renderMarkdown,
  useMarkdownRenderer,
} from './markdown/MarkdownRenderer';

type ChildrenProps = { children?: string };

installIntlayerMarkdown({
  components: {
    h1: ({ children }: ChildrenProps) => `<h1 class="title">${children}</h1>`,
  },
});

const getMarkdownNode = (): any =>
  (
    getDictionary(
      {
        key: 'markdown-provider',
        content: {
          body: {
            nodeType: NodeTypes.MARKDOWN,
            [NodeTypes.MARKDOWN]: '# Title\n\n**bold**',
          },
        },
      } as any,
      'en'
    ) as any
  ).body;

describe('markdown with installIntlayerMarkdown components', () => {
  it('renders the value with the provider components', () => {
    expect(getMarkdownNode().value).toContain('<h1 class="title">Title</h1>');
  });

  it('merges the components of use() over the provider ones', () => {
    const html: string = getMarkdownNode().use({
      strong: ({ children }: ChildrenProps) => `<b>${children}</b>`,
    });

    expect(html).toContain('<h1 class="title">Title</h1>');
    expect(html).toContain('<b>bold</b>');
  });

  it('applies the provider components in useMarkdownRenderer', () => {
    expect(useMarkdownRenderer()('# Hi')).toContain(
      '<h1 class="title">Hi</h1>'
    );
  });

  it('applies the given components in renderMarkdown', () => {
    expect(
      renderMarkdown('**Hi**', {
        components: {
          strong: ({ children }: ChildrenProps) => `[${children}]`,
        },
      })
    ).toContain('[Hi]');
  });
});

describe('vanilla markdown runtime', () => {
  it('writes no React key attribute', () => {
    const html = compileMarkdown('- one\n- two\n\n| a |\n| - |\n| b |');

    expect(html).toContain('<li>one</li>');
    expect(html).not.toContain('key=');
  });
});
