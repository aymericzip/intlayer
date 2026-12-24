import { describe, expect, it } from 'bun:test';
import { getDisplayedUrl } from './projectUrl';

describe('getDisplayedUrl', () => {
  it('drops the protocol and the trailing slash', () => {
    expect(getDisplayedUrl('https://example.com/')).toBe('example.com');
    expect(getDisplayedUrl('http://localhost:3000/app')).toBe(
      'localhost:3000/app'
    );
  });
});
