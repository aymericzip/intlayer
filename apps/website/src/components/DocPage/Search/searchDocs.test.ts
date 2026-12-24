import { describe, expect, it } from 'bun:test';
import type { DocMetadata } from '@intlayer/docs';
import { createDocSearchIndex, searchDocIndex } from './searchDocs';

const createDoc = (
  docKey: string,
  title: string,
  priority?: number
): DocMetadata => ({
  docKey,
  title,
  priority,
  url: `https://intlayer.org/doc/${docKey}`,
  relativeUrl: `/doc/${docKey}`,
  githubUrl: '',
  slugs: ['doc', docKey],
  description: '',
  keywords: [],
  createdAt: '2026-01-01',
  updatedAt: '2026-01-01',
});

describe('searchDocIndex', () => {
  it('ranks the higher priority page first among equally relevant matches', () => {
    const docs = [
      createDoc('package', 'useLocale hook', 5),
      createDoc('guide', 'useLocale hook', 10),
    ];

    const results = searchDocIndex(createDocSearchIndex(docs), 'useLocale');

    expect(results.map((doc) => doc.docKey)).toEqual(['guide', 'package']);
  });

  it('keeps a far more relevant match ahead of a higher priority one', () => {
    const docs = [
      createDoc('guide', 'Next.js internationalization routing guide', 10),
      createDoc('faq', 'Routing', 2),
    ];

    const results = searchDocIndex(createDocSearchIndex(docs), 'Routing');

    expect(results[0]?.docKey).toBe('faq');
  });

  it('treats a page without priority as a default priority page', () => {
    const docs = [createDoc('low', 'Plural', 2), createDoc('unset', 'Plural')];

    const results = searchDocIndex(createDocSearchIndex(docs), 'Plural');

    expect(results.map((doc) => doc.docKey)).toEqual(['unset', 'low']);
  });

  const guides = [
    createDoc('nuxt', 'Translate your Nuxt app', 9),
    createDoc('next-intl', 'Migrate from next-intl', 7),
    createDoc('fill', 'Auto Fill', 8),
    createDoc('plural', 'Plural', 8),
    createDoc('database', '多语言数据库', 8),
  ];
  const search = (query: string) =>
    searchDocIndex(createDocSearchIndex(guides), query).map(
      ({ docKey }) => docKey
    );

  it.each([
    ['How do I install it in my Nuxt app?', 'nuxt'],
    ['next-intl', 'next-intl'],
    ['autofill', 'fill'],
    ['plurals', 'plural'],
    ['plurla', 'plural'],
    ['数据库', 'database'],
  ])('finds the page of %p', (query, docKey) => {
    expect(search(query)[0]).toBe(docKey);
  });

  it.each(['', '  ', '?', 'kubernetes'])('finds nothing for %p', (query) => {
    expect(search(query)).toEqual([]);
  });
});
