import { describe, expect, it } from 'bun:test';
import {
  getApplicationURLs,
  isFromApplicationDomain,
  isLocalURL,
  splitApplicationURL,
} from './applicationDomain';

const APPLICATION_URL = 'https://www.example.com/app';

describe('isFromApplicationDomain', () => {
  it.each([
    'https://example.com',
    'https://www.example.com',
    'https://fr.example.com',
  ])('accepts %s', (origin) => {
    expect(isFromApplicationDomain(origin, APPLICATION_URL)).toBe(true);
  });

  it.each([
    'https://evil.com',
    'https://notexample.com',
    'https://example.com.evil.com',
    'http://localhost:3000',
    'null',
    undefined,
  ])('refuses %s', (origin) => {
    expect(isFromApplicationDomain(origin, APPLICATION_URL)).toBe(false);
  });

  it.each([undefined, '', '*'])(
    'refuses every origin when the application URL is %s',
    (applicationURL) => {
      expect(
        isFromApplicationDomain('https://example.com', applicationURL)
      ).toBe(false);
    }
  );

  it('accepts localhost for a local application', () => {
    expect(
      isFromApplicationDomain('http://localhost:5173', 'http://localhost:3000')
    ).toBe(true);
  });
});

describe('isLocalURL', () => {
  it('recognises the hosts of this machine', () => {
    expect(isLocalURL('http://localhost:3000')).toBe(true);
    expect(isLocalURL('http://[::1]:3000')).toBe(true);
    expect(isLocalURL('https://localhost.evil.com')).toBe(false);
    expect(isLocalURL(undefined)).toBe(false);
  });
});

describe('several application URLs', () => {
  const URLS = ['https://example.com', 'https://example.fr'];

  it('keeps the first URL as the main one, without empty or repeated values', () => {
    expect(splitApplicationURL(['', ...URLS, 'https://example.fr'])).toEqual({
      applicationURL: 'https://example.com',
      additionalApplicationURLs: ['https://example.fr'],
    });
    expect(splitApplicationURL('https://example.com')).toEqual({
      applicationURL: 'https://example.com',
    });
    expect(splitApplicationURL('')).toEqual({ applicationURL: undefined });
  });

  it('lists every URL, the main one first', () => {
    expect(getApplicationURLs(splitApplicationURL(URLS))).toEqual(URLS);
    expect(getApplicationURLs(undefined)).toEqual([]);
  });

  it('accepts the pages of each domain only', () => {
    expect(isFromApplicationDomain('https://www.example.fr', URLS)).toBe(true);
    expect(isFromApplicationDomain('https://example.de', URLS)).toBe(false);
    expect(isFromApplicationDomain('https://example.fr', [])).toBe(false);
  });
});
