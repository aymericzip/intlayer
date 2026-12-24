import { describe, expect, it } from 'bun:test';
import { runInNewContext } from 'node:vm';
import { mergeDefaults, mergeDefaultsReplacingArrays } from './mergeDefaults';

describe('mergeDefaults', () => {
  it('fills missing, null and undefined values, recursively', () => {
    expect(
      mergeDefaults(
        { a: { b: 1, c: null }, d: undefined, e: false, f: 0, g: '' },
        { a: { b: 2, c: 3 }, d: 4, e: true, f: 1, g: 'g', h: 5 }
      ) as object
    ).toEqual({ a: { b: 1, c: 3 }, d: 4, e: false, f: 0, g: '', h: 5 });
  });

  it('gives precedence to the first defaults and concatenates arrays', () => {
    expect(
      mergeDefaults({ list: [1] }, { list: [2], a: 1 }, { list: [3], a: 2 })
    ).toEqual({ list: [1, 2, 3], a: 1 });
  });

  it('does not mutate its arguments', () => {
    const source = { a: { b: 1 } };
    const defaults = { a: { c: 2 } };

    mergeDefaults(source, defaults);

    expect(source).toEqual({ a: { b: 1 } });
    expect(defaults).toEqual({ a: { c: 2 } });
  });

  it('keeps class instances, functions and iterables as they are', () => {
    class Custom {
      value = 1;
    }
    const instance = new Custom();
    const load = () => 1;
    const set = new Set([1]);

    const merged = mergeDefaults(
      { instance, load, set },
      { instance: { other: 1 }, load: { other: 1 }, set: { other: 1 } }
    );

    expect(merged.instance).toBe(instance as never);
    expect(merged.load).toBe(load as never);
    expect(merged.set).toBe(set as never);
  });

  it('ignores prototype pollution', () => {
    const polluted = JSON.parse('{"__proto__":{"isAdmin":true},"a":1}');

    expect(mergeDefaults(polluted, {})).toEqual({ a: 1 });
    expect(({} as { isAdmin?: boolean }).isAdmin).toBeUndefined();
  });

  it('returns a copy when there are no defaults', () => {
    const source = { a: 1 };
    const merged = mergeDefaults(source);

    expect(merged).toEqual(source);
    expect(merged).not.toBe(source);
  });

  it('ignores a source that is not a plain object', () => {
    expect(mergeDefaults(undefined as never, { a: 1 }) as object).toEqual({
      a: 1,
    });
  });

  it('merges the plain objects of another realm', () => {
    const foreign = runInNewContext('({ a: { b: 1 } })') as {
      a: { b: number };
    };

    expect(mergeDefaults(foreign, { a: { c: 2 } })).toEqual({
      a: { b: 1, c: 2 },
    });
  });

  it('merges module namespaces', async () => {
    const namespace = await import('./mergeDefaults');

    expect(
      mergeDefaults({ nested: namespace }, { nested: { other: 1 } }) as object
    ).toEqual({ nested: { ...namespace, other: 1 } });
  });

  it('ignores defaults that are not plain objects', () => {
    expect(mergeDefaults({ a: 1 }, ...([undefined] as never[]))).toEqual({
      a: 1,
    });
  });
});

describe('mergeDefaults without a source', () => {
  it('returns the defaults', () => {
    expect(mergeDefaults(undefined, { a: 1 }) as object).toEqual({ a: 1 });
  });
});

describe('mergeDefaultsReplacingArrays', () => {
  it('keeps the array of the first argument', () => {
    expect(
      mergeDefaultsReplacingArrays(
        { nested: { locales: ['fr'] } },
        { nested: { locales: ['en', 'es'], other: [1] } }
      )
    ).toEqual({ nested: { locales: ['fr'], other: [1] } });
  });
});
