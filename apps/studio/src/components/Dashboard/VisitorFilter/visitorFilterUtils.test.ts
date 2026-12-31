import { describe, expect, it } from 'bun:test';
import {
  countVisitorFilters,
  selectIdentity,
  selectTeam,
  toggleAttributeValue,
  toggleDomain,
  toggleLocale,
} from './visitorFilterUtils';

describe('visitor filter', () => {
  it('selects an identity and the team apart', () => {
    let filter = selectIdentity(undefined, 'signedIn');
    filter = selectTeam(filter, 'included');

    expect(filter).toEqual({ identity: 'signedIn', team: 'included' });
    expect(countVisitorFilters(filter)).toBe(2);

    filter = selectIdentity(filter, undefined);
    expect(filter).toEqual({ team: 'included' });
    expect(selectTeam(filter, undefined)).toBeUndefined();
  });

  it('adds a domain and keeps the other parts', () => {
    const filter = toggleDomain({ team: 'included' }, 'example.cn');

    expect(filter).toEqual({ team: 'included', domains: ['example.cn'] });
    expect(countVisitorFilters(filter)).toBe(2);
    expect(toggleDomain(filter, 'example.cn')).toEqual({ team: 'included' });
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

  it('keeps the languages when the other filters change', () => {
    let filter = toggleLocale(undefined, 'fr');
    filter = toggleLocale(filter, 'en-GB');
    filter = toggleAttributeValue(filter, 'plan', 'pro');
    filter = selectIdentity(filter, 'anonymous');

    expect(filter).toEqual({ identity: 'anonymous', locales: ['fr', 'en-GB'] });
    expect(countVisitorFilters(filter)).toBe(3);

    filter = toggleLocale(selectIdentity(filter, undefined), 'fr');
    expect(toggleLocale(filter, 'en-GB')).toBeUndefined();
  });

  it('never combines anonymous visitors with attributes', () => {
    const filter = toggleAttributeValue(undefined, 'plan', 'pro');
    const anonymous = selectIdentity(filter, 'anonymous');

    expect(anonymous).toEqual({ identity: 'anonymous' });
    expect(toggleAttributeValue(anonymous, 'plan', 'pro')).toEqual(filter!);
  });
});
