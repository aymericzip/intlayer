import { describe, expect, it } from 'bun:test';
import { formatVariantLabel, toObjectVariant } from './variantFields';

describe('toObjectVariant', () => {
  it('composes an object variant from several criteria', () => {
    expect(
      toObjectVariant([
        { key: ' country ', value: 'fr' },
        { key: 'target', value: 'MARKETING' },
        { key: '', value: '' },
      ])
    ).toEqual({ country: 'fr', target: 'MARKETING' });
  });

  it('refuses no criterion, half-filled rows and repeated keys', () => {
    expect(toObjectVariant([{ key: '', value: '' }])).toBeNull();
    expect(toObjectVariant([{ key: 'country', value: '' }])).toBeNull();
    expect(
      toObjectVariant([
        { key: 'country', value: 'fr' },
        { key: 'country', value: 'us' },
      ])
    ).toBeNull();
  });
});

describe('formatVariantLabel', () => {
  it('lists the criteria of an object variant', () => {
    expect(formatVariantLabel({ country: 'fr', target: 'MARKETING' })).toBe(
      'country: fr, target: MARKETING'
    );
  });
});
