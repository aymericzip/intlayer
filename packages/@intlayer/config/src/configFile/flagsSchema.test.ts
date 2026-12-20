import { describe, expect, it } from 'bun:test';
import {
  experimentsSchema,
  flagsSchema,
  intlayerConfigSchema,
} from './configurationSchema';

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

describe('experimentsSchema', () => {
  const flags = {
    'new-checkout': { type: 'boolean' },
    'checkout-copy': { type: 'string', values: ['default', 'urgent'] },
    layout: { type: 'string', values: ['grid', 'list'] },
  };

  /** Issues of a configuration holding `flags` and these experiments. */
  const getIssues = (experiments: Record<string, unknown>) =>
    intlayerConfigSchema.safeParse({ flags, experiments }).error?.issues ?? [];

  it('accepts target, rollout and experiment rules, and content', () => {
    expect(
      getIssues({
        'new-checkout': {
          flag: 'new-checkout',
          rules: [
            { kind: 'target', when: { locales: ['fr'] }, value: true },
            { kind: 'rollout', percentage: 20, value: true },
          ],
        },
        'checkout-copy': {
          flag: 'checkout-copy',
          dictionaries: ['checkout-cta'],
          database: ['product'],
          rules: [
            {
              kind: 'experiment',
              experiment: 'checkout-copy-test',
              arms: [{ value: 'default' }, { value: 'urgent', weight: 2 }],
              allocation: 50,
            },
          ],
        },
      })
    ).toEqual([]);
  });

  it('rejects an experiment on an undeclared flag', () => {
    expect(getIssues({ beta: { flag: 'beta' } })[0]?.path).toEqual([
      'experiments',
      'beta',
      'flag',
    ]);
  });

  it('rejects a rule value the flag does not declare', () => {
    expect(
      getIssues({
        layout: {
          flag: 'layout',
          rules: [{ kind: 'target', when: {}, value: 'table' }],
        },
      })[0]?.path
    ).toEqual(['experiments', 'layout', 'rules']);
    expect(
      getIssues({
        checkout: {
          flag: 'new-checkout',
          rules: [{ kind: 'target', when: {}, value: 'yes' }],
        },
      })
    ).toHaveLength(1);
  });

  it('rejects a percentage over 100 and an experiment with a single arm', () => {
    expect(
      experimentsSchema.safeParse({
        beta: {
          flag: 'beta',
          rules: [{ kind: 'rollout', percentage: 120, value: true }],
        },
      }).success
    ).toBe(false);
    expect(
      experimentsSchema.safeParse({
        beta: {
          flag: 'beta',
          rules: [
            { kind: 'experiment', experiment: 'beta', arms: [{ value: true }] },
          ],
        },
      }).success
    ).toBe(false);
  });

  it('requires `default` in the values of a flag driving content', () => {
    expect(
      getIssues({ layout: { flag: 'layout', dictionaries: ['hero'] } })
    ).toHaveLength(1);
  });

  it('rejects a dictionary or a table following two flags', () => {
    expect(
      experimentsSchema.safeParse({
        first: { flag: 'first', dictionaries: ['hero'] },
        second: { flag: 'second', dictionaries: ['hero'] },
      }).success
    ).toBe(false);
    expect(
      experimentsSchema.safeParse({
        first: { flag: 'first', database: ['post'] },
        second: { flag: 'second', database: ['post'] },
      }).success
    ).toBe(false);
    expect(
      experimentsSchema.safeParse({
        first: { flag: 'copy', dictionaries: ['hero'] },
        second: { flag: 'copy', dictionaries: ['hero'] },
      }).success
    ).toBe(true);
  });
});
