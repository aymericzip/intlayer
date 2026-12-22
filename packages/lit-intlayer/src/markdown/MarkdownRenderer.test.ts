// @vitest-environment jsdom
import { describe, expect, it } from 'bun:test';
import { HTMLRenderer } from '../html/HTMLRenderer';
import { MarkdownRenderer } from './MarkdownRenderer';

const textOf = (element: HTMLElement): string =>
  element.innerHTML.replace(/<!--[^>]*-->/g, '').trim();

const mount = async <
  Element extends HTMLElement & { updateComplete: Promise<boolean> },
>(
  element: Element,
  properties: Partial<Element>
): Promise<Element> => {
  Object.assign(element, properties);
  document.body.append(element);
  await element.updateComplete;

  return element;
};

describe('<intlayer-markdown-renderer>', () => {
  it('keeps its reactive properties: no class field shadows them', async () => {
    const element = await mount(new MarkdownRenderer(), {
      content: '# Hello',
    });

    expect(Object.hasOwn(element, 'content')).toBe(false);
    expect(textOf(element)).toContain('Hello</h1>');

    element.content = '# Bye';
    await element.updateComplete;

    expect(textOf(element)).toContain('Bye</h1>');
    element.remove();
  });

  it('renders with renderMarkdown, or its renderMarkdownFn alias', async () => {
    const byName = await mount(new MarkdownRenderer(), {
      content: 'a',
      renderMarkdown: (markdown) => `<p>named ${markdown}</p>`,
    });
    const byAlias = await mount(new MarkdownRenderer(), {
      content: 'b',
      renderMarkdownFn: (markdown) => `<p>alias ${markdown}</p>`,
    });

    expect(textOf(byName)).toBe('<p>named a</p>');
    expect(textOf(byAlias)).toBe('<p>alias b</p>');
    byName.remove();
    byAlias.remove();
  });

  it('applies its components', async () => {
    const element = await mount(new MarkdownRenderer(), {
      content: '# Title',
      components: {
        h1: ({ children }) => `<h1 class="custom">${children}</h1>`,
      },
    });

    expect(textOf(element)).toContain('<h1 class="custom">Title</h1>');
    element.remove();
  });
});

describe('<intlayer-html-renderer>', () => {
  it('keeps its reactive properties and applies its components', async () => {
    const element = await mount(new HTMLRenderer(), {
      content: '<p>Hi <Badge>beta</Badge></p>',
      components: {
        Badge: ({ children }) => `<span class="badge">${children}</span>`,
      },
    });

    expect(Object.hasOwn(element, 'content')).toBe(false);
    expect(textOf(element)).toBe('<p>Hi <span class="badge">beta</span></p>');

    element.content = '<p>Bye</p>';
    await element.updateComplete;

    expect(textOf(element)).toBe('<p>Bye</p>');
    element.remove();
  });
});
