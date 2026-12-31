import { describe, expect, it } from 'bun:test';
import { getAttributeBrackets } from '@intlayer/backend-contract/analytics';
import {
  countVisitorFilters,
  getAttributeRange,
  listAttributeChoices,
  selectAttributeRange,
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

describe('range of an attribute', () => {
  const brackets = getAttributeBrackets('age')!;
  const selectAge = (
    range: { from?: number; to?: number },
    filter?: Parameters<typeof selectAttributeRange>[0]
  ) => selectAttributeRange(filter, 'age', brackets, range);

  it('selects every bracket between the limits', () => {
    const filter = selectAge({ from: 25, to: 44 });

    expect(filter).toEqual({
      attributes: [{ name: 'age', values: ['25-34', '35-44'] }],
    });
    expect(getAttributeRange(filter, 'age', brackets)).toEqual({
      from: 25,
      to: 44,
    });
    expect(countVisitorFilters(filter)).toBe(1);
  });

  it('leaves a limit open', () => {
    const adults = selectAge({ from: 55 });
    const minors = selectAge({ to: 24 });

    expect(adults?.attributes?.[0]?.values).toEqual(['55-64', '65+']);
    expect(getAttributeRange(adults, 'age', brackets)).toEqual({ from: 55 });
    expect(minors?.attributes?.[0]?.values).toEqual(['<18', '18-24']);
    expect(getAttributeRange(minors, 'age', brackets)).toEqual({ to: 24 });
    expect(selectAge({}, adults)).toBeUndefined();
  });

  it('keeps the users without the attribute', () => {
    const filter = toggleAttributeValue(selectAge({ from: 65 }), 'age', null);

    expect(countVisitorFilters(filter)).toBe(2);
    expect(selectAge({}, filter)).toEqual({
      attributes: [{ name: 'age', values: [null] }],
    });
  });
});

describe('listAttributeChoices', () => {
  const toAttribute = (name: string, values: string[]) => ({
    name,
    rows: values.map((key) => ({ key, users: 1, views: 0 })),
  });

  it('lists the usual attributes first, then those of the app', () => {
    const choices = listAttributeChoices(
      [
        toAttribute('seats', ['4']),
        toAttribute('companySize', ['11-50']),
        toAttribute('age', ['25-34']),
        toAttribute('plan', ['pro']),
      ],
      undefined
    );

    expect(choices.map(({ name }) => name)).toEqual([
      'plan',
      'age',
      'companySize',
      'seats',
    ]);
    expect(choices.map(({ brackets }) => Boolean(brackets))).toEqual([
      false,
      true,
      true,
      false,
    ]);
  });

  it('lists the own groups of an app as values', () => {
    const [choice] = listAttributeChoices(
      [toAttribute('company_size', ['startup', '11-50'])],
      undefined
    );

    expect(choice).toEqual({
      name: 'company_size',
      values: ['startup', '11-50'],
    });
  });

  it('keeps what is selected without recent visits', () => {
    expect(
      listAttributeChoices([toAttribute('plan', ['pro'])], {
        attributes: [
          { name: 'plan', values: ['free', null] },
          { name: 'role', values: ['admin'] },
        ],
      })
    ).toEqual([
      { name: 'plan', values: ['pro', 'free'] },
      { name: 'role', values: ['admin'] },
    ]);
  });
});
