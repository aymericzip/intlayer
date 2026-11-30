import { describe, expect, it } from 'vitest';
import { uriToPath } from './uriToPath';

describe('uriToPath', () => {
  it('keeps POSIX paths unchanged', () => {
    expect(uriToPath('file:///home/user/project/src/page.tsx')).toBe(
      '/home/user/project/src/page.tsx'
    );
  });

  it('strips the leading slash from Windows drive-letter paths', () => {
    expect(uriToPath('file:///C:/projects/my-app/src/page.tsx')).toBe(
      'C:/projects/my-app/src/page.tsx'
    );
  });

  it('decodes percent-encoded characters', () => {
    expect(uriToPath('file:///C:/projects/my%20app/src/page.tsx')).toBe(
      'C:/projects/my app/src/page.tsx'
    );
  });
});
