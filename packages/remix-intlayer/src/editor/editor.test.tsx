/** @jsxImportSource remix/component */
import { describe, expect, it, vi } from 'bun:test';
import { type RemixNode, unsafeHTML } from 'remix/component';
import { renderToString } from 'remix/component/server';
import { createRouter } from 'remix/router';

vi.mock('@intlayer/engine/build', () => ({
  prepareIntlayerServer: vi.fn(() => () => undefined),
}));

vi.mock('@intlayer/config/built', () => ({
  internationalization: {
    locales: ['en', 'fr'],
    requiredLocales: [],
    defaultLocale: 'en',
  },
  routing: { mode: 'prefix-no-default', storage: {} },
  editor: { enabled: true, url: 'http://localhost:8000' },
  studio: { url: 'https://studio.example.com' },
  analytics: { enabled: false },
  auth: {},
  log: {},
}));

vi.mock('@intlayer/entry', () => ({
  getDictionaries: () => ({
    page: {
      key: 'page',
      content: {
        title: 'Hello',
        greeting: { $insert: 'Hello {{name}}' },
        body: { $md: 'Some **text**' },
      },
    },
  }),
}));

const unmergedDictionaries = {
  page: [{ key: 'page', localId: 'page::local::page.content.ts' }],
};

vi.mock('@intlayer/entry/unmerged', () => ({
  getUnmergedDictionaries: () => ({
    page: [{ key: 'page', localId: 'page::local::page.content.ts' }],
  }),
}));

const { getEditorProps, intlayer, useIntlayer } = await import('../index');

type PageContent = {
  title: string;
  greeting: (values: { name: string }) => string;
  body: { toHTML: () => string };
};

const TITLE_WRAPPER =
  '<intlayer-content-selector-wrapper key-path="[{&quot;type&quot;:&quot;object&quot;,&quot;key&quot;:&quot;title&quot;}]" dictionary-key="page">Hello</intlayer-content-selector-wrapper>';

/** Response of a page that renders `getNode`, requested with `headers`. */
const request = async (
  getNode: (content: PageContent) => RemixNode,
  headers: Record<string, string> = {}
): Promise<Response> => {
  const router = createRouter({
    middleware: [intlayer({ isDevServer: false })],
  });

  router.get('/*', async () => {
    const content = useIntlayer('page') as unknown as PageContent;

    return new Response(await renderToString(getNode(content)));
  });

  return router.fetch(new Request('http://localhost/', { headers }));
};

/** Text of a response whose only content is an escaped text. */
const decodeText = async (response: Response): Promise<string> =>
  (await response.text())
    .replaceAll('&quot;', '"')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&amp;', '&');

const FRAME_HEADERS = { 'sec-fetch-dest': 'iframe' };

describe('visual editor', () => {
  it('renders plain texts for the visitors', async () => {
    const response = await request(({ title }) => <h1>{title}</h1>);

    expect(await response.text()).toBe('<h1>Hello</h1>');
  });

  it('renders selectable texts in a frame', async () => {
    const response = await request(
      ({ title }) => <h1>{title}</h1>,
      FRAME_HEADERS
    );

    expect(await response.text()).toBe(`<h1>${TITLE_WRAPPER}</h1>`);
  });

  it('keeps the texts selectable after a client navigation', async () => {
    const response = await request(({ title }) => <h1>{title}</h1>, {
      'x-remix-frame': 'true',
      'x-intlayer-editor': 'true',
    });

    expect(await response.text()).toContain(TITLE_WRAPPER);
  });

  it('keeps the text in attributes and string operations', async () => {
    const response = await request(
      ({ title }) => <p title={title}>{`${title} ${title.toUpperCase()}`}</p>,
      FRAME_HEADERS
    );

    expect(await response.text()).toBe('<p title="Hello">Hello HELLO</p>');
  });

  it('gives client entries the text, and the element as children', async () => {
    const response = await request(
      ({ title }) => JSON.stringify({ label: title, children: title }),
      FRAME_HEADERS
    );

    expect(JSON.parse(await decodeText(response))).toMatchObject({
      label: 'Hello',
      children: { $rmx: true, props: { children: 'Hello' } },
    });
  });

  it('selects an inserted text as a whole', async () => {
    const html = await (
      await request(
        ({ greeting }) => <p>{greeting({ name: 'Ada' })}</p>,
        FRAME_HEADERS
      )
    ).text();

    expect(html).toContain('dictionary-key="page">Hello Ada</intlayer-');
  });

  it('wraps the HTML of Markdown nodes in a frame only', async () => {
    const getNode = ({ body }: PageContent) => (
      <div innerHTML={unsafeHTML(body.toHTML())} />
    );

    expect(await (await request(getNode)).text()).not.toContain('intlayer-');
    expect(await (await request(getNode, FRAME_HEADERS)).text()).toContain(
      'intlayer-content-selector-wrapper'
    );
  });

  it('separates both renders in the caches', async () => {
    const response = await request(({ title }) => title);

    expect(response.headers.get('vary')).toContain('Sec-Fetch-Dest');
  });

  it('serves the declared dictionaries to the editor client', async () => {
    const router = createRouter({
      middleware: [intlayer({ isDevServer: false })],
    });

    const response = await router.fetch(
      new Request('http://localhost/_intlayer/editor/dictionaries')
    );

    expect(await response.json()).toEqual(unmergedDictionaries);
  });

  it('gives the editor settings to the framed pages only', async () => {
    const router = createRouter({
      middleware: [intlayer({ isDevServer: false })],
    });
    router.get('/*', () => Response.json(getEditorProps()));

    const getProps = async (headers: Record<string, string>) =>
      (
        await router.fetch(new Request('http://localhost/', { headers }))
      ).json();

    expect(await getProps({})).toEqual({ locale: 'en' });
    expect(await getProps(FRAME_HEADERS)).toMatchObject({
      settings: { editor: { enabled: true } },
      locale: 'en',
      localePages: [
        { locale: 'en', href: '/' },
        { locale: 'fr', href: '/fr' },
      ],
    });
  });
});
