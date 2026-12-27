import { afterEach, describe, expect, it } from 'bun:test';
import { crawlPageUrls, extractPageUrls } from './crawlPageUrls';
import { discoverSiteUrls } from './sitemap';

const ORIGIN = 'https://example.com';
const fetchOptions = { userAgent: 'test', timeoutMs: 1_000 };
const originalFetch = globalThis.fetch;

/** Serves `pages` by URL, 404 otherwise, and records the requested URLs. */
const mockSite = (pages: Record<string, string | Response>): string[] => {
  const requestedUrls: string[] = [];
  globalThis.fetch = (async (input: string) => {
    requestedUrls.push(input);
    const page = pages[input];
    if (page instanceof Response) return page;
    return new Response(page ?? '', { status: page === undefined ? 404 : 200 });
  }) as unknown as typeof fetch;
  return requestedUrls;
};

afterEach(() => {
  globalThis.fetch = originalFetch;
});

describe('extractPageUrls', () => {
  it('keeps same-host pages and hreflang alternates only', () => {
    const html = `
<link rel="alternate" hreflang="fr" href="https://example.fr/">
<a href="/about#team">About</a>
<a href="contact">Contact</a>
<a href="https://other.com/">Other</a>
<a href="mailto:hello@example.com">Mail</a>
<a href="/brochure.pdf">PDF</a>
<!-- <a href="/hidden">Hidden</a> -->`;

    expect(extractPageUrls(html, `${ORIGIN}/en/`)).toEqual([
      `${ORIGIN}/about`,
      `${ORIGIN}/en/contact`,
      'https://example.fr/',
    ]);
  });

  it('resolves relative links against <base>', () => {
    expect(
      extractPageUrls('<base href="/docs/"><a href="intro">Intro</a>', ORIGIN)
    ).toEqual([`${ORIGIN}/docs/intro`]);
  });
});

describe('crawlPageUrls', () => {
  it('follows links, listing each page once', async () => {
    mockSite({
      [`${ORIGIN}/`]: '<a href="/a">A</a><a href="/a/">A</a>',
      [`${ORIGIN}/a`]: '<a href="/">Home</a><a href="/b">B</a>',
    });

    expect(await crawlPageUrls(`${ORIGIN}/`, fetchOptions)).toEqual([
      `${ORIGIN}/`,
      `${ORIGIN}/a`,
      `${ORIGIN}/b`,
    ]);
  });

  it('follows the redirect of the entry page to another host', async () => {
    mockSite({
      [`${ORIGIN}/`]: new Response(null, {
        status: 302,
        headers: { location: 'https://app.example.com/' },
      }),
      'https://app.example.com/': '<a href="/a">A</a>',
    });

    expect(await crawlPageUrls(`${ORIGIN}/`, fetchOptions)).toEqual([
      `${ORIGIN}/`,
      'https://app.example.com/a',
    ]);
  });

  it('stops at its limits', async () => {
    const links = Array.from(
      { length: 30 },
      (_, index) => `<a href="/${index}">${index}</a>`
    ).join('');
    const requestedUrls = mockSite({ [`${ORIGIN}/`]: links });

    const urls = await crawlPageUrls(`${ORIGIN}/`, fetchOptions, {
      maxFetchedPages: 3,
      maxUrls: 20,
    });

    expect(urls).toHaveLength(20);
    expect(requestedUrls.length).toBeLessThanOrEqual(3);
  });
});

describe('discoverSiteUrls', () => {
  it('reads the sitemap without crawling when there is one', async () => {
    const requestedUrls = mockSite({
      [`${ORIGIN}/sitemap.xml`]: `<urlset><url><loc>${ORIGIN}/listed</loc></url></urlset>`,
      [`${ORIGIN}/`]: '<a href="/linked">Linked</a>',
    });

    expect(await discoverSiteUrls(`${ORIGIN}/`, fetchOptions)).toEqual([
      `${ORIGIN}/listed`,
    ]);
    expect(requestedUrls).not.toContain(`${ORIGIN}/`);
  });

  it('crawls the links allowed by robots.txt without a sitemap', async () => {
    mockSite({
      [`${ORIGIN}/robots.txt`]: 'User-agent: *\nDisallow: /admin',
      [`${ORIGIN}/`]: '<a href="/linked">Linked</a><a href="/admin">Admin</a>',
    });

    expect(await discoverSiteUrls(`${ORIGIN}/`, fetchOptions)).toEqual([
      `${ORIGIN}/`,
      `${ORIGIN}/linked`,
    ]);
  });

  it('returns the page itself when nothing answers', async () => {
    mockSite({});
    expect(await discoverSiteUrls(`${ORIGIN}/`, fetchOptions)).toEqual([
      `${ORIGIN}/`,
    ]);
  });
});
