import { describe, expect, it } from 'bun:test';
import { isProjectPageUrl } from './analytics.controller';

describe('isProjectPageUrl', () => {
  const applicationURLs = [
    'https://example.com/app',
    'https://my-app.vercel.app',
  ];

  it('accepts pages of the application origin', () => {
    expect(
      isProjectPageUrl('https://example.com/en/pricing', applicationURLs)
    ).toBe(true);
    expect(
      isProjectPageUrl('https://my-app.vercel.app/en', applicationURLs)
    ).toBe(true);
  });

  it('rejects other origins, schemes and ports', () => {
    expect(isProjectPageUrl('https://evil.com/', applicationURLs)).toBe(false);
    expect(isProjectPageUrl('http://example.com/', applicationURLs)).toBe(
      false
    );
    expect(isProjectPageUrl('https://example.com:8443/', applicationURLs)).toBe(
      false
    );
    expect(isProjectPageUrl('http://169.254.169.254/', applicationURLs)).toBe(
      false
    );
  });

  it('rejects everything without an application URL', () => {
    expect(isProjectPageUrl('https://example.com/', [])).toBe(false);
    expect(isProjectPageUrl('not a url', applicationURLs)).toBe(false);
  });
});
