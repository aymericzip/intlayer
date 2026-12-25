import { describe, expect, it } from 'bun:test';
import { isProjectPageUrl } from './analytics.controller';

describe('isProjectPageUrl', () => {
  const applicationUrls = ['https://example.com/app', 'https://example.fr'];

  it('accepts pages of the application origin', () => {
    expect(
      isProjectPageUrl('https://example.com/en/pricing', applicationUrls)
    ).toBe(true);
    expect(isProjectPageUrl('https://example.fr/', applicationUrls)).toBe(true);
  });

  it('rejects other origins, schemes and ports', () => {
    expect(isProjectPageUrl('https://evil.com/', applicationUrls)).toBe(false);
    expect(isProjectPageUrl('http://example.com/', applicationUrls)).toBe(
      false
    );
    expect(isProjectPageUrl('https://example.com:8443/', applicationUrls)).toBe(
      false
    );
    expect(isProjectPageUrl('http://169.254.169.254/', applicationUrls)).toBe(
      false
    );
  });

  it('rejects everything without an application URL', () => {
    expect(isProjectPageUrl('https://example.com/', [])).toBe(false);
    expect(isProjectPageUrl('not a url', applicationUrls)).toBe(false);
  });
});
