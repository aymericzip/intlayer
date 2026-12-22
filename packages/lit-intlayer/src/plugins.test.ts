// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'bun:test';
import type { Plugins } from '@intlayer/core/interpreter';
import { html, render } from 'lit';

/** Whether the page runs inside the visual editor. */
const editorState = vi.hoisted(() => ({ isEnabled: false }));

vi.mock('@intlayer/core/editor', () => ({
  get isEnabled() {
    return editorState.isEnabled;
  },
}));

import { htmlPlugin, markdownStringPlugin } from './plugins';

type RenderedNode = {
  value: string;
  raw: string;
  use: (components?: object) => RenderedNode;
};

const nodeProps = { dictionaryKey: 'card', keyPath: [], plugins: [] };

const transformHTML = (source: string): RenderedNode =>
  (htmlPlugin as Plugins).transform(
    { nodeType: 'html', html: source },
    nodeProps,
    (value: unknown) => value
  ) as RenderedNode;

const transformMarkdown = (source: string): RenderedNode =>
  (markdownStringPlugin as Plugins).transform(
    source,
    nodeProps,
    (value: unknown) => value
  ) as RenderedNode;

/** HTML Lit renders for a value, without its comment markers. */
const renderToHTML = (value: unknown): string => {
  const container = document.createElement('div');
  render(html`${value}`, container);

  return container.innerHTML.replace(/<!--[^>]*-->/g, '');
};

afterEach(() => {
  editorState.isEnabled = false;
});

describe('html node', () => {
  it('renders the source and serves it as .value and .raw', () => {
    const node = transformHTML('<p>Hello <b>world</b></p>');

    expect(renderToHTML(node)).toBe('<p>Hello <b>world</b></p>');
    expect(node.value).toBe('<p>Hello <b>world</b></p>');
    expect(node.raw).toBe(node.value);
  });

  it('renders the template components of .use()', () => {
    const node = transformHTML('<p>Hi <Badge>beta</Badge></p>').use({
      Badge: ({ children }: { children?: unknown }) =>
        html`<span class="badge">${children}</span>`,
    });

    expect(renderToHTML(node)).toBe(
      '<p>Hi <span class="badge">beta</span></p>'
    );
  });

  it('renders .use() in the editor selector, not as [object Object]', () => {
    editorState.isEnabled = true;

    const node = transformHTML('<p>Hi <Badge>beta</Badge></p>').use({
      Badge: ({ children }: { children?: unknown }) =>
        html`<em>${children}</em>`,
    });
    const rendered = renderToHTML(node);

    expect(rendered).not.toContain('[object Object]');
    expect(rendered).toBe(
      '<intlayer-content-selector-wrapper key-path="[]" dictionary-key="card"><p>Hi <em>beta</em></p></intlayer-content-selector-wrapper>'
    );
  });

  it('emits no editor selector outside the editor', () => {
    expect(renderToHTML(transformHTML('<p>Hi</p>'))).not.toContain(
      'intlayer-content-selector-wrapper'
    );
  });
});

describe('markdown node', () => {
  it('serves its source as .value and .raw', () => {
    const node = transformMarkdown('# Title');

    expect(node.value).toBe('# Title');
    expect(node.raw).toBe('# Title');
    expect(renderToHTML(node)).toContain('Title</h1>');
  });

  it('applies the provider components, under the call-site ones', async () => {
    const { installIntlayerMarkdown } =
      await import('./markdown/installIntlayerMarkdown');

    installIntlayerMarkdown({
      components: {
        h1: ({ children }) => `<h1 class="provider">${children}</h1>`,
        p: ({ children }) => `<p class="provider">${children}</p>`,
      },
    });

    const node = transformMarkdown('# Title\n\nText');

    expect(renderToHTML(node)).toContain('<h1 class="provider">Title</h1>');

    const rendered = renderToHTML(
      node.use({
        p: ({ children }: { children?: string }) =>
          `<p class="call-site">${children}</p>`,
      })
    );

    expect(rendered).toContain('<h1 class="provider">Title</h1>');
    expect(rendered).toContain('<p class="call-site">Text</p>');
  });
});
