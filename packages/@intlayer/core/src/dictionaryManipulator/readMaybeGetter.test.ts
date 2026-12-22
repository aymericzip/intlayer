import { describe, expect, it } from 'bun:test';
import { readMaybeGetter } from './readMaybeGetter';

describe('readMaybeGetter', () => {
  it('returns a plain value as is', () => {
    const selector = { variant: 'promo' };

    expect(readMaybeGetter(selector)).toBe(selector);
    expect(readMaybeGetter('fr')).toBe('fr');
    expect(readMaybeGetter(undefined)).toBeUndefined();
  });

  it('calls a function on each read', () => {
    let variant = 'default';
    const getSelector = () => ({ variant });

    expect(readMaybeGetter(getSelector)).toEqual({ variant: 'default' });

    variant = 'promo';

    expect(readMaybeGetter(getSelector)).toEqual({ variant: 'promo' });
  });
});
