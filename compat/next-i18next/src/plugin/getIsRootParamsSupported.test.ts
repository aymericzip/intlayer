import { describe, expect, it } from 'bun:test';
import { getIsRootParamsSupported } from './getIsRootParamsSupported';

describe('getIsRootParamsSupported', () => {
  it('is false on Next.js 14, which has no next/root-params', () => {
    expect(getIsRootParamsSupported({}, '14.2.35')).toBe(false);
    expect(
      getIsRootParamsSupported(
        { experimental: { rootParams: true } as never },
        '14.2.35'
      )
    ).toBe(false);
  });

  it('follows experimental.rootParams and cacheComponents on Next.js 15', () => {
    expect(getIsRootParamsSupported({}, '15.5.29')).toBe(false);
    expect(
      getIsRootParamsSupported(
        { experimental: { rootParams: true } as never },
        '15.5.29'
      )
    ).toBe(true);
    expect(
      getIsRootParamsSupported(
        { experimental: { cacheComponents: true } as never },
        '15.5.29'
      )
    ).toBe(true);
    expect(
      getIsRootParamsSupported(
        { experimental: { rootParams: false, cacheComponents: true } as never },
        '15.5.29'
      )
    ).toBe(false);
  });

  it('is true on Next.js 16 and later', () => {
    expect(getIsRootParamsSupported({}, '16.0.0')).toBe(true);
    expect(getIsRootParamsSupported({}, '17.1.0')).toBe(true);
  });

  it('is false when Next.js cannot be resolved', () => {
    expect(getIsRootParamsSupported({}, undefined)).toBe(false);
  });
});
