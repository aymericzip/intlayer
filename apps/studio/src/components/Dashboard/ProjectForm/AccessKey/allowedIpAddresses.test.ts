import { describe, expect, it } from 'bun:test';
import { areIpRangesValid, parseIpRanges } from './allowedIpAddresses';

describe('parseIpRanges', () => {
  it('splits on lines, spaces and commas, without duplicates', () => {
    expect(
      parseIpRanges(' 203.0.113.7\n198.51.100.0/24, 2001:db8::/32\n203.0.113.7')
    ).toEqual(['203.0.113.7', '198.51.100.0/24', '2001:db8::/32']);
  });

  it('reads nothing from an empty field', () => {
    expect(parseIpRanges()).toEqual([]);
    expect(parseIpRanges(' \n ')).toEqual([]);
  });
});

describe('areIpRangesValid', () => {
  it('accepts addresses and CIDR ranges', () => {
    expect(
      areIpRangesValid(['203.0.113.7', '198.51.100.0/24', '::1', 'fc00::/7'])
    ).toBe(true);
    expect(areIpRangesValid([])).toBe(true);
  });

  it('refuses anything else, and lists that are too long', () => {
    expect(areIpRangesValid(['203.0.113'])).toBe(false);
    expect(areIpRangesValid(['203.0.113.7/33'])).toBe(false);
    expect(areIpRangesValid(['example.com'])).toBe(false);
    expect(
      areIpRangesValid(Array.from({ length: 101 }, () => '203.0.113.7'))
    ).toBe(false);
  });
});
