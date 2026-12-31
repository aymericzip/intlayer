import { describe, expect, it } from 'bun:test';
import {
  getVisitorCondition,
  parseVisitorFilter,
  toVisitCondition,
} from './visitorFilter';

describe('getVisitorCondition', () => {
  it('leaves the team out, unless selected', () => {
    expect(getVisitorCondition()).toEqual({ profile: { $ne: 'team' } });
    expect(getVisitorCondition({ team: 'only' })).toEqual({ profile: 'team' });
    expect(getVisitorCondition({ team: 'included' })).toEqual({});
    expect(getVisitorCondition({ team: 'only', identity: 'signedIn' })).toEqual(
      { profile: 'team', isSignedIn: true }
    );
  });

  it('tells signed-in users from anonymous visitors', () => {
    expect(getVisitorCondition({ identity: 'signedIn' }).isSignedIn).toBe(true);
    // Visits older than the field are anonymous
    expect(getVisitorCondition({ identity: 'anonymous' }).isSignedIn).toEqual({
      $ne: true,
    });
  });

  it('matches any attribute, and the users without it', () => {
    expect(
      getVisitorCondition({
        attributes: [
          { name: 'plan', values: ['pro', 'free'] },
          { name: 'region', values: [null] },
        ],
      })
    ).toEqual({
      profile: { $ne: 'team' },
      isSignedIn: true,
      'session.plan': { $in: ['pro', 'free'] },
      'session.region': { $in: [null] },
    });
  });
});

describe('toVisitCondition', () => {
  it('looks for the domains in the pages of the visits', () => {
    const condition = getVisitorCondition({ domains: ['example.cn'] });

    expect(condition.domain).toEqual({ $in: ['example.cn'] });
    expect(toVisitCondition(condition)).toEqual({
      profile: { $ne: 'team' },
      'steps.domain': { $in: ['example.cn'] },
    });
  });

  it('reads the language on the pages of the visits', () => {
    const condition = getVisitorCondition({ locales: ['fr', 'en-GB'] });

    expect(condition).toEqual({
      profile: { $ne: 'team' },
      locale: { $in: ['fr', 'en-GB'] },
    });
    expect(toVisitCondition(condition)).toEqual({
      profile: { $ne: 'team' },
      'steps.locale': { $in: ['fr', 'en-GB'] },
    });
    expect(toVisitCondition(getVisitorCondition())).toEqual(
      getVisitorCondition()
    );
  });
});

describe('parseVisitorFilter', () => {
  it('reads a filter', () => {
    expect(parseVisitorFilter(undefined)).toBeUndefined();
    expect(parseVisitorFilter('{"identity":"signedIn"}')).toEqual({
      identity: 'signedIn',
    });
  });

  it('refuses names and values that would change the query', () => {
    const createFilter = (name: string, value: unknown) =>
      JSON.stringify({ attributes: [{ name, values: [value] }] });

    for (const serializedFilter of [
      '{',
      createFilter('plan.$where', 'pro'),
      createFilter('$plan', 'pro'),
      createFilter('plan', { $ne: null }),
    ]) {
      expect(() => parseVisitorFilter(serializedFilter)).toThrow();
    }
  });
});
