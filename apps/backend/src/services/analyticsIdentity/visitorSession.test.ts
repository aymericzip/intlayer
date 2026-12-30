import { describe, expect, it } from 'bun:test';
import { sanitizeSession, toAgeBracket } from './visitorSession';

describe('toAgeBracket', () => {
  it('gives the bracket of an age', () => {
    expect([12, 18, 24, 25, 34, 64, 65, 99].map(toAgeBracket)).toEqual([
      '<18',
      '18-24',
      '18-24',
      '25-34',
      '25-34',
      '55-64',
      '65+',
      '65+',
    ]);
    expect(toAgeBracket(-1)).toBeUndefined();
    expect(toAgeBracket(Number.NaN)).toBeUndefined();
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
