import { describe, expect, it, vi } from 'bun:test';
import type { FlagsConfig } from '@intlayer/types/flag';
import {
  getFlagDefaultValue,
  isValidFlagValue,
  resolveFlagValues,
} from './resolveFlagValues';

const declarations: FlagsConfig = {
  'new-checkout': { type: 'boolean', default: true },
  beta: { type: 'boolean' },
  layout: { type: 'string', values: ['grid', 'list'] },
  theme: { type: 'string', values: ['light', 'dark'], default: 'dark' },
};

describe('isValidFlagValue', () => {
  it('accepts only booleans for a boolean flag', () => {
    expect(isValidFlagValue({ type: 'boolean' }, false)).toBe(true);
    expect(isValidFlagValue({ type: 'boolean' }, 'true')).toBe(false);
    expect(isValidFlagValue({ type: 'boolean' }, 1)).toBe(false);
  });

  it('accepts only a declared value for a string flag', () => {
    const declaration = { type: 'string', values: ['grid', 'list'] } as const;

    expect(isValidFlagValue(declaration, 'list')).toBe(true);
    expect(isValidFlagValue(declaration, 'table')).toBe(false);
    expect(isValidFlagValue(declaration, true)).toBe(false);
  });
});

describe('getFlagDefaultValue', () => {
  it('falls back to false, then to the first value', () => {
    expect(getFlagDefaultValue({ type: 'boolean' })).toBe(false);
    expect(getFlagDefaultValue({ type: 'boolean', default: true })).toBe(true);
    expect(
      getFlagDefaultValue({ type: 'string', values: ['grid', 'list'] })
    ).toBe('grid');
    expect(
      getFlagDefaultValue({
        type: 'string',
        values: ['grid', 'list'],
        default: 'list',
      })
    ).toBe('list');
  });

  it('ignores a default that is not one of the values', () => {
    expect(
      getFlagDefaultValue({
        type: 'string',
        values: ['grid', 'list'],
        default: 'table',
      })
    ).toBe('grid');
  });
});

describe('resolveFlagValues', () => {
  it('serves the defaults without any source', () => {
    expect(resolveFlagValues(declarations, [])).toEqual({
      'new-checkout': true,
      beta: false,
      layout: 'grid',
      theme: 'dark',
    });
  });

  it('takes the first valid value by source priority', () => {
    const backendValues = { layout: 'list' };
    const fileValues = { layout: 'grid', beta: true };

    expect(
      resolveFlagValues(declarations, [backendValues, fileValues])
    ).toEqual({
      'new-checkout': true,
      beta: true,
      layout: 'list',
      theme: 'dark',
    });
  });

  it('skips invalid values, reports them and tries the next source', () => {
    const onInvalidValue = vi.fn();

    const values = resolveFlagValues(
      declarations,
      [{ layout: 'table', beta: 'yes' }, { layout: 'list' }],
      { onInvalidValue }
    );

    expect(values.layout).toBe('list');
    expect(values.beta).toBe(false);
    expect(onInvalidValue).toHaveBeenCalledWith({
      key: 'layout',
      value: 'table',
      sourceIndex: 0,
    });
    expect(onInvalidValue).toHaveBeenCalledWith({
      key: 'beta',
      value: 'yes',
      sourceIndex: 0,
    });
  });

  it('drops the keys that are not declared', () => {
    expect(
      resolveFlagValues({ beta: { type: 'boolean' } }, [
        { beta: true, removed: true },
      ])
    ).toEqual({ beta: true });
  });

  it('ignores missing sources and inherited properties', () => {
    const inherited = Object.create({ beta: true }) as Record<string, unknown>;

    expect(
      resolveFlagValues({ beta: { type: 'boolean' } }, [
        null,
        undefined,
        inherited,
      ])
    ).toEqual({ beta: false });
  });
});
