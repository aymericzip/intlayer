export type RssItem = {
  title: string;
  url: string;
  description?: string;
  author?: string;
  publishedDate: Date;
  updatedDate: Date;
};

export type RssChannel = {
  title: string;
  description: string;
  siteUrl: string;
  feedUrl: string;
  copyright: string;
  language: string;
  publishedDate: Date;
  items: RssItem[];
};

const XML_ENTITIES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
};

const escapeXml = (text: string): string =>
  text.replace(/[&<>"]/g, (character) => XML_ENTITIES[character]);

const buildTag = (name: string, text: string, indent: string): string =>
  `${indent}<${name}>${escapeXml(text)}</${name}>`;

const buildItem = ({
  title,
  url,
  description,
  author,
  publishedDate,
  updatedDate,
}: RssItem): string => {
  const indent = '      ';

  return [
    '    <item>',
    buildTag('title', title, indent),
    ...(description ? [buildTag('description', description, indent)] : []),
    buildTag('link', url, indent),
    `${indent}<guid isPermaLink="false">${escapeXml(url)}</guid>`,
    ...(author ? [buildTag('dc:creator', author, indent)] : []),
    buildTag('pubDate', publishedDate.toUTCString(), indent),
    buildTag('atom:updated', updatedDate.toISOString(), indent),
    '    </item>',
  ].join('\n');
};

/** Builds the RSS 2.0 document of a channel. */
export const buildRssFeed = ({
  title,
  description,
  siteUrl,
  feedUrl,
  copyright,
  language,
  publishedDate,
  items,
}: RssChannel): string => {
  const indent = '    ';
  const date = publishedDate.toUTCString();

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    buildTag('title', title, indent),
    buildTag('description', description, indent),
    buildTag('link', siteUrl, indent),
    buildTag('lastBuildDate', date, indent),
    `${indent}<atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml"/>`,
    buildTag('pubDate', date, indent),
    buildTag('copyright', copyright, indent),
    buildTag('language', language, indent),
    ...items.map(buildItem),
    '  </channel>',
    '</rss>',
  ].join('\n');
};
