import { describe, expect, test } from 'bun:test';
import { BLOG_POSTS, editPost } from './blogPosts';

const [firstPost, secondPost] = BLOG_POSTS;
const { slug } = firstPost;

describe('editPost', () => {
  test('changes a translatable field in one language only', () => {
    const [editedPost, untouchedPost] = editPost(
      BLOG_POSTS,
      { slug, field: 'title', value: 'Bonne nuit' },
      'fr'
    );

    expect(editedPost.title).toEqual({ ...firstPost.title, fr: 'Bonne nuit' });
    expect(untouchedPost).toBe(secondPost);
  });

  test('changes the author and the date in every language', () => {
    const withAuthor = editPost(
      BLOG_POSTS,
      { slug, field: 'authorId', value: 'Kenji Sato' },
      'en'
    );
    const [editedPost] = editPost(
      withAuthor,
      { slug, field: 'publishedAt', value: '2026-01-02' },
      'en'
    );

    expect(editedPost.author).toBe('Kenji Sato');
    expect(editedPost.publishedAt).toBe('2026-01-02');
  });
});
