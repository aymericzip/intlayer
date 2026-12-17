import { describe, expect, it } from 'vitest';
import { flagsSchema } from './configurationSchema';

describe('flagsSchema', () => {
  it('accepts boolean and string flag declarations', () => {
    const result = flagsSchema.safeParse({
      'new-checkout': { type: 'boolean', default: true },
      'pricing.layout_v2': {
        type: 'string',
        values: ['grid', 'list'],
        default: 'list',
        description: 'Layout of the pricing page',
      },
    });

    expect(result.success).toBe(true);
  });

  it('rejects a key that does not start with a letter or a digit', () => {
    expect(
      flagsSchema.safeParse({ '-checkout': { type: 'boolean' } }).success
    ).toBe(false);
    expect(
      flagsSchema.safeParse({ 'new checkout': { type: 'boolean' } }).success
    ).toBe(false);
  });

  it('rejects a string flag without values, or with duplicated values', () => {
    expect(
      flagsSchema.safeParse({ layout: { type: 'string', values: [] } }).success
    ).toBe(false);
    expect(
      flagsSchema.safeParse({
        layout: { type: 'string', values: ['grid', 'grid'] },
      }).success
    ).toBe(false);
  });

  it('rejects a default value outside of values', () => {
    const result = flagsSchema.safeParse({
      layout: { type: 'string', values: ['grid', 'list'], default: 'table' },
    });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.path).toEqual(['layout', 'default']);
  });

  it('rejects an unknown type and a mistyped default', () => {
    expect(
      flagsSchema.safeParse({ ratio: { type: 'number', default: 1 } }).success
    ).toBe(false);
    expect(
      flagsSchema.safeParse({ enabled: { type: 'boolean', default: 'yes' } })
        .success
    ).toBe(false);
  });
});
