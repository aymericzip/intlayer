import { describe, expect, it } from 'bun:test';
import { submitProjectSchema } from './requestSchemas';

const parseUrl = (url: string): boolean =>
  submitProjectSchema.safeParse({ name: 'Site', url }).success;

describe('submitProjectSchema', () => {
  it('accepts a web address', () => {
    expect(parseUrl('https://example.com')).toBe(true);
    expect(parseUrl('http://example.com/fr?a=b')).toBe(true);
  });

  it('refuses the schemes a link must not open', () => {
    expect(parseUrl('javascript:alert(1)')).toBe(false);
    expect(parseUrl('data:text/html,<script>alert(1)</script>')).toBe(false);
    expect(parseUrl('ftp://example.com')).toBe(false);
  });

  it('refuses a repository URL', () => {
    expect(parseUrl('https://github.com/owner/repository')).toBe(false);
  });
});
