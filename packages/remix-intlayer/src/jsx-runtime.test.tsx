/** @jsxImportSource remix-intlayer */

import { describe, expect, it, vi } from 'bun:test';
import { renderToString } from 'remix/component/server';
import { redirect } from 'remix/response/redirect';
import { createRouter } from 'remix/router';
import { intlayer } from './index';
import { localize } from './navigation';

vi.mock('@intlayer/engine/build', () => ({
  prepareIntlayerServer: vi.fn(() => () => undefined),
}));

vi.mock('@intlayer/entry', () => ({
  getDictionaries: () => ({}),
}));

const Links = () => () => (
  <nav>
    <a href="/about">About</a>
    <a href="/about" hreflang="en">
      English
    </a>
    <a href="#faq">FAQ</a>
    <a href="/report.pdf" download>
      Report
    </a>
    <a href="https://example.com">Example</a>
  </nav>
);

const localizedRedirect = localize(redirect);

const router = createRouter({ middleware: [intlayer({ isDevServer: false })] });

router.get('/links', async () => new Response(await renderToString(<Links />)));
router.get('/go', () => localizedRedirect('/about', 303));
router.get('/go-fr', () => localize(redirect, { locale: 'fr' })('/about', 303));

const fetchPath = (path: string): Promise<Response> =>
  router.fetch(
    new Request(`http://localhost${path}`, {
      headers: { 'accept-language': 'en' },
    })
  );

describe('remix-intlayer/jsx-runtime', () => {
  it('localizes the <a> links for the request locale', async () => {
    const html = await (await fetchPath('/fr/links')).text();

    expect(html).toContain('<a href="/fr/about">About</a>');
    expect(html).toContain('<a href="/about" hreflang="en">English</a>');
    expect(html).toContain('<a href="#faq">FAQ</a>');
    expect(html).toContain('<a href="/report.pdf" download>Report</a>');
    expect(html).toContain('<a href="https://example.com">Example</a>');
  });

  it('keeps the links of the default locale unprefixed', async () => {
    const html = await (await fetchPath('/links')).text();

    expect(html).toContain('<a href="/about">About</a>');
  });
});

describe('remix-intlayer/navigation', () => {
  it('localizes redirect for the request locale', async () => {
    const response = await fetchPath('/fr/go');

    expect(response.status).toBe(303);
    expect(response.headers.get('location')).toBe('/fr/about');
  });

  it('localizes redirect for a fixed locale', async () => {
    const response = await fetchPath('/go-fr');

    expect(response.headers.get('location')).toBe('/fr/about');
  });
});
