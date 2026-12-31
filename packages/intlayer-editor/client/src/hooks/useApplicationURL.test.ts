import { describe, expect, test } from 'bun:test';
import { resolveApplicationURL } from './useApplicationURL';

const applicationURLs = ['http://localhost:3000', 'https://example.com'];

describe('resolveApplicationURL', () => {
  test('opens the first URL by default', () => {
    expect(resolveApplicationURL(applicationURLs, null)).toBe(
      'http://localhost:3000'
    );
  });

  test('opens the selected URL', () => {
    expect(resolveApplicationURL(applicationURLs, 'https://example.com')).toBe(
      'https://example.com'
    );
  });

  test('ignores a selected URL that left the configuration', () => {
    expect(resolveApplicationURL(applicationURLs, 'https://old.com')).toBe(
      'http://localhost:3000'
    );
  });

  test('is undefined without an application URL', () => {
    expect(resolveApplicationURL([], 'https://example.com')).toBeUndefined();
  });
});
