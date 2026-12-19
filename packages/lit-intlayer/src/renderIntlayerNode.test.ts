// @vitest-environment node
import { describe, expect, it, vi } from 'bun:test';
import { renderIntlayerNode } from './renderIntlayerNode';

// Records the directive results the html plugin builds; can freeze the next one
const unsafeHTMLResults = vi.hoisted(() => ({
  created: [] as object[],
  isFreezingNext: false,
}));

vi.mock('lit/directives/unsafe-html.js', async (importOriginal) => {
  const actual =
    await importOriginal<typeof import('lit/directives/unsafe-html.js')>();

  return {
    ...actual,
    unsafeHTML: (content: string) => {
      const result = actual.unsafeHTML(content);

      if (unsafeHTMLResults.isFreezingNext) Object.freeze(result);
      unsafeHTMLResults.created.push(result);

      return result;
    },
  };
});

const transformHTML = async (html: string) => {
  const { htmlPlugin } = await import('./plugins');

  return htmlPlugin.transform(
    { nodeType: 'html', html },
    { dictionaryKey: 'test', keyPath: [], plugins: [] },
    (value: unknown) => value
  );
};

describe('renderIntlayerNode', () => {
  it('behaves like its value', () => {
    const node = renderIntlayerNode({ value: 'Hello' });

    expect(node.value).toBe('Hello');
    expect(`${node}!`).toBe('Hello!');
    expect(node.toUpperCase()).toBe('HELLO');
    expect('toUpperCase' in node).toBe(true);
    expect(node.length).toBe(5);
  });

  it('serves the updated value after __update', () => {
    const node = renderIntlayerNode({ value: 'Hello' });

    node.__update(renderIntlayerNode({ value: 'Bonjour' }));

    expect(node.value).toBe('Bonjour');
    expect(node.toUpperCase()).toBe('BONJOUR');
  });
});

describe('html node', () => {
  it('renders through Lit and behaves like its raw source', async () => {
    const { htmlPlugin } = await import('./plugins');
    const node = htmlPlugin.transform(
      { nodeType: 'html', html: '<b>Hi</b>' },
      { dictionaryKey: 'test', keyPath: [], plugins: [] },
      (value: unknown) => value
    );

    expect(node._$litDirective$).toBeDefined();
    expect(`${node}`).toBe('<b>Hi</b>');
    expect(node.value).toBe('<b>Hi</b>');
    expect(node.includes('Hi')).toBe(true);
    expect(typeof node.use).toBe('function');
  });

  it('makes its own directive result the node', async () => {
    const node = await transformHTML('<i>Own</i>');

    expect(node).toBe(unsafeHTMLResults.created.at(-1));
    expect(`${node}`).toBe('<i>Own</i>');
  });

  it('copies a frozen directive result', async () => {
    unsafeHTMLResults.isFreezingNext = true;

    try {
      const node = await transformHTML('<i>Frozen</i>');

      expect(node).not.toBe(unsafeHTMLResults.created.at(-1));
      expect(node._$litDirective$).toBeDefined();
      expect(node.value).toBe('<i>Frozen</i>');
      expect(`${node}`).toBe('<i>Frozen</i>');
    } finally {
      unsafeHTMLResults.isFreezingNext = false;
    }
  });
});
