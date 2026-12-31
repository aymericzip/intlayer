import { describe, expect, it } from 'bun:test';
import {
  getApplicationURLs,
  isFromApplicationDomain,
  isLocalURL,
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

describe('getApplicationURLs', () => {
  it('reads one URL, a list, and the resolved form', () => {
    const urls = ['https://example.com', 'https://example.cn'];

    expect(getApplicationURLs({ applicationURL: urls[0] })).toEqual([urls[0]!]);
    expect(
      getApplicationURLs({ applicationURL: [...urls, undefined, '', urls[0]] })
    ).toEqual(urls);
    expect(
      getApplicationURLs({
        applicationURL: urls[0],
        otherApplicationURLs: urls.slice(1),
      })
    ).toEqual(urls);
    expect(getApplicationURLs(undefined)).toEqual([]);
  });
});
