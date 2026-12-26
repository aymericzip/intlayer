import { describe, expect, it, vi } from 'bun:test';
import { type ComponentChildren, render, type VNode } from 'preact';

vi.mock('@intlayer/config/built', () => ({
  internationalization: { locales: ['en'], defaultLocale: 'en' },
  routing: { mode: 'prefix-no-default', storage: {} },
  editor: { enabled: true },
  analytics: { enabled: false },
  auth: {},
  log: {},
}));

vi.mock('./editor/ContentSelector', () => ({
  ContentSelector: ({ children }: { children: ComponentChildren }) => (
    <mark>{children}</mark>
  ),
}));

const { getDictionary } = await import('@intlayer/core/interpreter');
const { getPlugins } = await import('./plugins');

type Content = {
  title: (values: { name: string | VNode }) => ComponentChildren;
  element: ComponentChildren;
};

const getContent = (): Content =>
  getDictionary(
    {
      key: 'insertion-selector',
      content: {
        title: { $insert: 'Hello {{name}}' },
        element: <strong>Bold</strong>,
      },
    } as never,
    'en' as never,
    getPlugins('en' as never)
  ) as unknown as Content;

/** HTML of a node rendered in the document. */
const renderHTML = (node: ComponentChildren): string => {
  const container = document.createElement('div');
  render(node, container);

  return container.innerHTML;
};

describe('editor selection of Preact elements', () => {
  it('selects a text holding an inserted element as a whole', () => {
    const html = renderHTML(
      <h1>{getContent().title({ name: <b>Ada</b> })}</h1>
    );

    expect(html).toBe('<h1><mark>Hello <b>Ada</b></mark></h1>');
  });

  it('selects an element declared in the content without a key', () => {
    const html = renderHTML(<p>{getContent().element}</p>);

    expect(html).toBe('<p><mark><strong>Bold</strong></mark></p>');
  });
});
