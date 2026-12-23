import { describe, expect, expectTypeOf, it, vi } from 'bun:test';
import * as NodeTypes from '@intlayer/types/nodeType';
import { html } from 'remix/html-template';
import { useDictionary, useIntlayer } from './index';

vi.mock('@intlayer/engine/build', () => ({
  prepareIntlayerServer: vi.fn(() => () => undefined),
}));

const pageDictionary = {
  key: 'page',
  content: {
    title: 'Hello',
    body: {
      nodeType: NodeTypes.MARKDOWN,
      [NodeTypes.MARKDOWN]: {
        nodeType: NodeTypes.TRANSLATION,
        [NodeTypes.TRANSLATION]: {
          en: '# Hi **there**',
          fr: '# Salut **toi**',
        },
      },
    },
    note: {
      nodeType: NodeTypes.HTML,
      [NodeTypes.HTML]: '<b>bold</b>',
    },
  },
} as const;

vi.mock('@intlayer/entry', () => ({
  getDictionaries: () => ({ page: pageDictionary }),
}));

type PageContent = {
  title: string;
  body: { value: string; use: (components?: object) => string };
  note: { value: string; use: (components?: object) => string };
};

describe('remix-intlayer plugins', () => {
  it('keeps plain strings primitive', () => {
    const { title } = useIntlayer('page') as unknown as PageContent;

    expect(title).toBe('Hello');
    expect(typeof title).toBe('string');
  });

  it('renders md() nodes to HTML', () => {
    const { body } = useIntlayer('page') as unknown as PageContent;

    expect(body.value).toBe('<h1 id="hi-there">Hi <strong>there</strong></h1>');
    expect(
      body.use({
        strong: ({ children }: { children: string }) => `<em>${children}</em>`,
      })
    ).toBe('<h1 id="hi-there">Hi <em>there</em></h1>');
  });

  it('renders md() nodes for the requested locale', () => {
    const { body } = useDictionary(
      pageDictionary,
      'fr'
    ) as unknown as PageContent;

    expect(body.value).toBe(
      '<h1 id="salut-toi">Salut <strong>toi</strong></h1>'
    );
  });

  it('renders html() nodes with tag overrides', () => {
    const { note } = useIntlayer('page') as unknown as PageContent;

    expect(note.value).toBe('<b>bold</b>');
    expect(
      note.use({
        b: ({ children }: { children: string }) => `<i>${children}</i>`,
      })
    ).toBe('<i>bold</i>');
  });

  it('injects rendered nodes into a `remix/html-template` document', () => {
    const { note } = useIntlayer('page') as unknown as PageContent;

    expect(String(html`<p>${note.value}</p>`)).toBe(
      '<p>&lt;b&gt;bold&lt;/b&gt;</p>'
    );
    expect(String(html.raw`<p>${note.value}</p>`)).toBe('<p><b>bold</b></p>');
  });
});

describe('remix-intlayer node types', () => {
  it('types md() and html() nodes with their rendered value', () => {
    const { title, body, note } = useDictionary(pageDictionary);

    expectTypeOf(title).toEqualTypeOf<'Hello'>();
    expectTypeOf(body.value).toEqualTypeOf<string>();
    expectTypeOf(body.toHTML).returns.toEqualTypeOf<string>();
    expectTypeOf(body.use).returns.toEqualTypeOf<string>();
    expectTypeOf(note.value).toEqualTypeOf<string>();
    expectTypeOf(note.use).returns.toEqualTypeOf<string>();
  });

  it('types the front matter of a Markdown node', () => {
    const { article } = useDictionary({
      key: 'article',
      content: {
        article: {
          nodeType: NodeTypes.MARKDOWN,
          [NodeTypes.MARKDOWN]: '---\ntitle: Hi\n---\n# Hi',
          metadata: { title: 'Hi' },
        },
      },
    } as const);

    expectTypeOf(article.metadata.title.value).toEqualTypeOf<'Hi'>();
  });
});
