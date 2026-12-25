import { describe, expect, it } from 'bun:test';
import {
  getDictionaryIdentifier,
  getDictionaryQualifierLabel,
} from './getDictionaryIdentity';

describe('getDictionaryIdentifier', () => {
  it('prefers the remote ID', () => {
    expect(
      getDictionaryIdentifier({ id: '6b2c', localId: 'tone::remote::6b2c' })
    ).toBe('6b2c');
  });

  it('falls back to the file path of a local dictionary', () => {
    expect(
      getDictionaryIdentifier({ localId: 'tone::local::src/tone.content.ts' })
    ).toBe('src/tone.content.ts');
  });

  it('is undefined without any ID', () => {
    expect(getDictionaryIdentifier({})).toBeUndefined();
  });
});

describe('getDictionaryQualifierLabel', () => {
  it('joins the variant and the item', () => {
    expect(getDictionaryQualifierLabel({ variant: 'casual', item: 2 })).toBe(
      'casual · #2'
    );
  });

  it('keeps the item 0', () => {
    expect(getDictionaryQualifierLabel({ item: 0 })).toBe('#0');
  });

  it('is undefined without qualifier', () => {
    expect(getDictionaryQualifierLabel({})).toBeUndefined();
  });
});
