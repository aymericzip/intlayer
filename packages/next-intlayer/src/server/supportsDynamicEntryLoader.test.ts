import { describe, expect, it } from 'bun:test';
import { supportsDynamicEntryLoader } from './withIntlayer';

describe('supportsDynamicEntryLoader', () => {
  it('leaves Next.js 14 out, whose client manifest ignores browser async modules', () => {
    expect(supportsDynamicEntryLoader('14.2.35', false)).toBe(false);
  });

  it('accepts webpack from Next.js 15', () => {
    expect(supportsDynamicEntryLoader('15.0.0', false)).toBe(true);
    expect(supportsDynamicEntryLoader('16.4.0', false)).toBe(true);
  });

  it('accepts Turbopack from Next.js 16 only', () => {
    expect(supportsDynamicEntryLoader('15.5.0', true)).toBe(false);
    expect(supportsDynamicEntryLoader('16.0.0', true)).toBe(true);
  });
});
