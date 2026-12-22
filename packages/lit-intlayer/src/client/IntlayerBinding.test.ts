// @vitest-environment jsdom
import { describe, expect, it, vi } from 'bun:test';
import { html, render } from 'lit';

vi.mock('@intlayer/config/built', () => {
  const config = {
    internationalization: { locales: ['en', 'fr'], defaultLocale: 'en' },
    routing: {
      storage: { cookies: [], localStorage: [], sessionStorage: [] },
    },
    editor: { enabled: false },
  };
  return { ...config, default: config };
});

import { createLitHTMLNode } from '../litHTMLNode';
import { createContentProxy } from './IntlayerBinding';

const renderToHTML = (value: unknown): string => {
  const container = document.createElement('div');
  render(html`${value}`, container);

  return container.innerHTML.replace(/<!--[^>]*-->/g, '');
};

describe('createContentProxy', () => {
  it('renders root content that is a Lit value (root .content.md) as HTML', () => {
    const proxy = createContentProxy<unknown>(() => ({
      content: createLitHTMLNode('<h2>Guide</h2>', '## Guide'),
    }));

    expect(renderToHTML(proxy)).toBe('<h2>Guide</h2>');
    expect(String(proxy)).toBe('## Guide');
  });

  it('keeps a dictionary object from looking like a Lit value', () => {
    const proxy = createContentProxy<{ title: string }>(() => ({
      content: { title: 'Hello' },
    }));

    expect((proxy as Record<string, unknown>)._$litType$).toBeUndefined();
    expect(proxy.title).toBe('Hello');
  });
});
