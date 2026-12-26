import { describe, expect, it } from 'bun:test';
import { splitHref } from './splitHref';

describe('splitHref', () => {
  it('keeps a plain path as is', () => {
    expect(splitHref('/projects')).toEqual({ to: '/projects' });
  });

  it('extracts the hash', () => {
    expect(splitHref('/projects#access-keys')).toEqual({
      to: '/projects',
      hash: 'access-keys',
    });
  });

  it('extracts and decodes the search params', () => {
    expect(splitHref('/editor?path=%2Fabout%3Fpage%3D2#top')).toEqual({
      to: '/editor',
      search: { path: '/about?page=2' },
      hash: 'top',
    });
  });
});
