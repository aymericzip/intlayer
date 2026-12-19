import { describe, expect, it } from 'bun:test';
import { uriToPath } from './uriToPath';

describe('uriToPath', () => {
  it('keeps POSIX paths unchanged', () => {
    expect(
      uriToPath('file:///home/user/project/src/page.tsx', { windows: false })
    ).toBe('/home/user/project/src/page.tsx');
  });

  it('strips the leading slash from Windows drive-letter paths', () => {
    expect(
      uriToPath('file:///C:/projects/my-app/src/page.tsx', { windows: true })
    ).toBe('C:/projects/my-app/src/page.tsx');
  });

  it('handles the lowercase, encoded drive letter VS Code sends', () => {
    expect(
      uriToPath('file:///c%3A/projects/my-app/src/page.tsx', { windows: true })
    ).toBe('c:/projects/my-app/src/page.tsx');
  });

  it('keeps the host of Windows UNC paths', () => {
    expect(
      uriToPath('file://server/share/my-app/src/page.tsx', { windows: true })
    ).toBe('//server/share/my-app/src/page.tsx');
  });

  it('decodes percent-encoded characters', () => {
    expect(
      uriToPath('file:///C:/projects/my%20app/src/page.tsx', { windows: true })
    ).toBe('C:/projects/my app/src/page.tsx');
  });

  it('falls back to the pathname for non-file URIs', () => {
    expect(uriToPath('untitled:Untitled-1')).toBe('Untitled-1');
  });
});
