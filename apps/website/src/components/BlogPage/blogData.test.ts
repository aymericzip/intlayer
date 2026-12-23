import { describe, expect, it } from 'bun:test';
import type { BlogMetadata } from '@intlayer/docs';
import { toBlogNavSection } from './blogData';

const metadata = {
  docKey: './blog/en/post.md',
  title: 'Post',
  description: 'About',
  slugs: ['blog', 'post'],
  relativeUrl: '/blog/post',
  url: 'https://intlayer.org/blog/post',
  createdAt: '2026-01-01',
  author: 'handle',
  keywords: ['unused'],
  history: [{ version: '1', date: '2026-01-01', changes: 'unused' }],
} as unknown as BlogMetadata;

describe('toBlogNavSection', () => {
  it('drops what no list renders and names the author', () => {
    const section = toBlogNavSection(
      {
        group: {
          title: 'Group',
          frameworks: ['react'],
          subSections: { post: { title: 'Short', default: metadata } },
        },
      },
      (author) => (author === 'handle' ? 'Jane' : undefined)
    );

    const post = section.group.subSections?.post;

    expect(section.group.frameworks).toEqual(['react']);
    expect(post?.default?.author).toEqual({ name: 'Jane' });
    expect(post?.default).not.toHaveProperty('history');
    expect(post?.default).not.toHaveProperty('keywords');
  });
});
