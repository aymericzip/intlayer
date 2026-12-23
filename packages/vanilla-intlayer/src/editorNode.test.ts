import { describe, expect, it, vi } from 'bun:test';
import * as NodeTypes from '@intlayer/types/nodeType';

const mockConfig = vi.hoisted(() => ({
  editor: { enabled: true },
  internationalization: { defaultLocale: 'en', locales: ['en'] },
}));

vi.mock('@intlayer/config/built', () => ({
  ...mockConfig,
  default: mockConfig,
}));

// Inside the editor frame
vi.mock('@intlayer/core/editor', () => ({ isEnabled: true }));

import { getDictionary } from './getDictionary';

const getContent = (): any =>
  getDictionary(
    {
      key: 'editor-node',
      content: {
        title: 'Fish & <Chips>',
        body: { nodeType: NodeTypes.MARKDOWN, [NodeTypes.MARKDOWN]: '# Hi' },
        notice: {
          nodeType: NodeTypes.HTML,
          [NodeTypes.HTML]: '<p>Hi <strong>there</strong></p>',
        },
      },
    } as any,
    'en'
  );

const WRAPPER_START = '<intlayer-content-selector-wrapper key-path=';

describe('vanilla nodes inside the editor frame', () => {
  it('coerce a text node to its text', () => {
    const { title } = getContent();

    expect(String(title)).toBe('Fish & <Chips>');
    expect(`${title}`).toBe('Fish & <Chips>');
    expect(title.value).toBe('Fish & <Chips>');
  });

  it('wrap the escaped text in the editor selector in toHTML()', () => {
    const { title } = getContent();
    const html: string = title.toHTML();

    expect(html.startsWith(WRAPPER_START)).toBe(true);
    expect(html).toContain('dictionary-key="editor-node"');
    expect(html).toContain('>Fish &amp; &lt;Chips&gt;</intlayer-content');
  });

  it('keep the markdown source as text and its HTML in value', () => {
    const { body } = getContent();

    expect(String(body)).toBe('# Hi');
    expect(body.value).toContain('<h1');
    expect(body.value).not.toContain('intlayer-content-selector-wrapper');
  });

  it('wrap the rendered markdown, unescaped, in toHTML() and use()', () => {
    const { body } = getContent();

    expect(body.toHTML().startsWith(WRAPPER_START)).toBe(true);
    expect(body.toHTML()).toEndWith(
      `">${body.value}</intlayer-content-selector-wrapper>`
    );
    expect(body.use().startsWith(WRAPPER_START)).toBe(true);
    expect(body.use()).toContain('<h1');
  });

  it('wrap the rendered HTML, unescaped, in toHTML()', () => {
    const { notice } = getContent();

    expect(String(notice)).toBe('<p>Hi <strong>there</strong></p>');
    expect(notice.value).toBe('<p>Hi <strong>there</strong></p>');
    expect(notice.toHTML()).toContain('><p>Hi <strong>there</strong></p></');
    expect(notice.use().startsWith(WRAPPER_START)).toBe(true);
  });
});
