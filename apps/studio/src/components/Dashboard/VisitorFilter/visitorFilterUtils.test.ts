import { describe, expect, it } from 'bun:test';
import {
  countVisitorFilters,
  toggleAttributeValue,
  toggleIdentity,
} from './visitorFilterUtils';

describe('visitor filter', () => {
  it('selects one identity at a time', () => {
    const signedIn = toggleIdentity(undefined, 'signedIn');

    expect(signedIn).toEqual({ identity: 'signedIn' });
    expect(toggleIdentity(signedIn, 'team')).toEqual({ identity: 'team' });
    expect(toggleIdentity(signedIn, 'signedIn')).toBeUndefined();
  });

  it('adds and removes the values of any attribute', () => {
    let filter = toggleAttributeValue(undefined, 'plan', 'pro');
    filter = toggleAttributeValue(filter, 'plan', 'free');
    filter = toggleAttributeValue(filter, 'region', null);

    expect(filter).toEqual({
      attributes: [
        { name: 'plan', values: ['pro', 'free'] },
        { name: 'region', values: [null] },
      ],
    });
    expect(countVisitorFilters(filter)).toBe(3);

    filter = toggleAttributeValue(filter, 'region', null);
    filter = toggleAttributeValue(filter, 'plan', 'pro');
    expect(toggleAttributeValue(filter, 'plan', 'free')).toBeUndefined();
  });

  it('never combines anonymous visitors with attributes', () => {
    const filter = toggleAttributeValue(undefined, 'plan', 'pro');
    const anonymous = toggleIdentity(filter, 'anonymous');

    expect(anonymous).toEqual({ identity: 'anonymous' });
    expect(toggleAttributeValue(anonymous, 'plan', 'pro')).toEqual(filter!);
  });
});
