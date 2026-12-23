import { describe, expect, it } from 'bun:test';
import { getUrlPath } from './getUrlPath';

describe('getUrlPath', () => {
  it('keeps the query, which can hold the locale', () => {
    expect(getUrlPath('https://example.com')).toBe('/');
    expect(getUrlPath('https://example.com/about?lang=fr')).toBe(
      '/about?lang=fr'
    );
  });

  it('gives an invalid URL back', () => {
    expect(getUrlPath('about')).toBe('about');
  });
});
