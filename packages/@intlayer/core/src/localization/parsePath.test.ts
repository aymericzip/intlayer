import { describe, expect, it } from 'bun:test';
import { parsePath } from './parsePath';

describe('parsePath', () => {
  it('should read every URL as the URL API does', () => {
    for (const url of [
      '',
      '/',
      '/about',
      '/about/',
      '/fr/docs/v1.2/next.js',
      '/@user/a:b/~c',
      '/.well-known/x',
      '/a/../b',
      '/a/./b',
      '/a/%2e%2e/b',
      '//evil.com/x',
      '/fr//evil.com',
      '/à-propos',
      '/a b',
      '/a\\b',
      '/a\n',
      '/about?next=/#team',
      '#team',
      'about',
      'https://example.com/fr/about?a=1',
    ]) {
      const { pathname, search, hash } = new URL(url, 'http://e.com');

      expect(parsePath(url)).toMatchObject({ pathname, search, hash });
    }
  });
});
