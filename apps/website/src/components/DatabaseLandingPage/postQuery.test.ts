import { describe, expect, it } from 'bun:test';
import { BLOG_POSTS } from './blogPosts';
import { buildQueryCode, type PostQuery, runPostQuery } from './postQuery';

const QUERY: PostQuery = {
  titleContains: '',
  publishedSince: null,
  sort: { field: 'publishedAt', direction: 'desc' },
  locale: 'en',
  limit: 3,
};

const getSlugs = (query: Partial<PostQuery>, offset?: number) =>
  runPostQuery(BLOG_POSTS, { ...QUERY, ...query }, offset).items.map(
    ({ slug }) => slug
  );

describe('runPostQuery', () => {
  it('sorts by date in both directions', () => {
    expect(getSlugs({})).toEqual(['night-trains', 'slow-bread', 'city-bees']);
    expect(
      getSlugs({ sort: { field: 'publishedAt', direction: 'asc' }, limit: 1 })
    ).toEqual(['paper-maps']);
  });

  it('searches the title in the requested language only', () => {
    expect(getSlugs({ titleContains: 'PAIN', locale: 'fr' })).toEqual([
      'slow-bread',
    ]);
    expect(getSlugs({ titleContains: 'pain' })).toEqual([]);
  });

  it('sorts titles in the requested language', () => {
    const sort = { field: 'title', direction: 'asc' } as const;

    expect(getSlugs({ sort, limit: 1 })).toEqual(['city-bees']);
    expect(getSlugs({ sort, limit: 1, locale: 'fr' })).toEqual(['repair-cafe']);
  });

  it('keeps the posts published since a day, included', () => {
    expect(getSlugs({ publishedSince: '2026-12-02' })).toEqual([
      'night-trains',
      'slow-bread',
    ]);
  });

  it('gives the next page until the last one', () => {
    const firstPage = runPostQuery(BLOG_POSTS, QUERY);
    const lastPage = runPostQuery(
      BLOG_POSTS,
      QUERY,
      firstPage.nextOffset ?? undefined
    );

    expect(firstPage.nextOffset).toBe(3);
    expect(lastPage.items).toHaveLength(3);
    expect(lastPage.nextOffset).toBeNull();
  });
});

describe('buildQueryCode', () => {
  it('leaves out the filters that are not set', () => {
    expect(buildQueryCode(QUERY)).not.toContain('where');
    expect(buildQueryCode(QUERY)).toContain("orderBy: { publishedAt: 'desc' }");
  });

  it('writes the filters and escapes the text', () => {
    const code = buildQueryCode({
      ...QUERY,
      titleContains: "l'été",
      publishedSince: '2026-11-01',
    });

    expect(code).toContain("title: { contains: 'l\\'été' }");
    expect(code).toContain("publishedAt: { gte: new Date('2026-11-01') }");
  });

  it('passes the cursor on the following pages', () => {
    expect(buildQueryCode(QUERY)).not.toContain('previousCursor');
    expect(buildQueryCode(QUERY, true)).toContain('cursor: previousCursor');
  });
});
