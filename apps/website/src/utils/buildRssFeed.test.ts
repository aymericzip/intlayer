import { describe, expect, it } from 'bun:test';
import { buildRssFeed, type RssItem } from './buildRssFeed';

const buildFeed = (item: Partial<RssItem>) =>
  buildRssFeed({
    title: 'Blog',
    description: 'Posts',
    siteUrl: 'https://example.com',
    feedUrl: 'https://example.com/feed.xml',
    copyright: '2026 Example',
    language: 'en',
    publishedDate: new Date('2026-01-02T00:00:00Z'),
    items: [
      {
        title: 'Post',
        url: 'https://example.com/post',
        publishedDate: new Date('2026-01-01T00:00:00Z'),
        updatedDate: new Date('2026-01-02T00:00:00Z'),
        ...item,
      },
    ],
  });

describe('buildRssFeed', () => {
  it('escapes the texts and the urls', () => {
    const feed = buildFeed({
      title: 'Use <T> & "t"',
      url: 'https://example.com/post?a=1&b=2',
    });

    expect(feed).toContain('<title>Use &lt;T&gt; &amp; &quot;t&quot;</title>');
    expect(feed).toContain('<link>https://example.com/post?a=1&amp;b=2</link>');
  });

  it('writes the dates in the formats of RSS and Atom', () => {
    const feed = buildFeed({});

    expect(feed).toContain('<pubDate>Thu, 01 Jan 2026 00:00:00 GMT</pubDate>');
    expect(feed).toContain(
      '<atom:updated>2026-01-02T00:00:00.000Z</atom:updated>'
    );
  });

  it('leaves out the missing fields', () => {
    const [, item] = buildFeed({}).split('<item>');

    expect(item).not.toContain('<description>');
    expect(item).not.toContain('<dc:creator>');
  });
});
