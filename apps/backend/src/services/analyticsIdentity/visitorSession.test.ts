import { describe, expect, it } from 'bun:test';
import { sanitizeSession, toAttributeBracket } from './visitorSession';

describe('toAttributeBracket', () => {
  it('gives the bracket of an age', () => {
    expect(
      [12, 18, 24, 25, 34, 64, 65, 99].map((age) =>
        toAttributeBracket('age', age)
      )
    ).toEqual([
      '<18',
      '18-24',
      '18-24',
      '25-34',
      '25-34',
      '55-64',
      '65+',
      '65+',
    ]);
    expect(toAttributeBracket('age', -1)).toBeUndefined();
    expect(toAttributeBracket('age', Number.NaN)).toBeUndefined();
  });

  it('only knows the attributes with brackets', () => {
    expect(toAttributeBracket('companySize', 1000)).toBe('501-1000');
    expect(toAttributeBracket('plan', 3)).toBeUndefined();
    expect(toAttributeBracket('constructor', 3)).toBeUndefined();
  });
});

describe('sanitizeSession', () => {
  it('keeps the attributes as text, without the exact age', () => {
    expect(
      sanitizeSession({
        age: 34,
        gender: 'female',
        région: ' Bretagne ',
        isPro: true,
      })
    ).toEqual({
      age: '25-34',
      gender: 'female',
      région: 'Bretagne',
      isPro: 'true',
    });
  });

  it('groups the size of a company and writes a country code the same way', () => {
    expect(
      sanitizeSession({ company_size: '42', country: ' fr ', plan: 'pro' })
    ).toEqual({ company_size: '11-50', country: 'FR', plan: 'pro' });
    expect(
      sanitizeSession({ company_size: 'startup', country: 'France' })
    ).toEqual({ company_size: 'startup', country: 'France' });
  });

  it('never keeps an exact age', () => {
    expect(sanitizeSession({ Age: '34 years' })).toEqual({ Age: '25-34' });
    expect(sanitizeSession({ age: 'unknown' })).toBeUndefined();
    expect(sanitizeSession({ age: 200 })).toBeUndefined();
  });

  it('drops the invalid attributes', () => {
    expect(
      sanitizeSession({
        $where: 'x',
        'a.b': 'x',
        nested: { a: 1 },
        empty: '',
        missing: undefined,
        long: 'x'.repeat(65),
      })
    ).toBeUndefined();
    expect(sanitizeSession()).toBeUndefined();
  });

  it('limits the number of attributes and their total size', () => {
    const createSession = (value: string) =>
      Object.fromEntries(
        Array.from({ length: 30 }, (_, index) => [`attribute${index}`, value])
      );
    const countAttributes = (value: string) =>
      Object.keys(sanitizeSession(createSession(value)) ?? {}).length;

    expect(countAttributes('a')).toBe(20);
    expect(countAttributes('漢'.repeat(64))).toBeLessThan(11);
  });
});
