import { describe, expect, it } from 'bun:test';
import { nest } from '@intlayer/core/transpiler';
import {
  collectNestedKeys,
  collectQuotedNames,
  isTraceableKey,
} from './dictionaryReferences';

describe('collectQuotedNames', () => {
  it('finds the keys named by any quote', () => {
    expect(
      collectQuotedNames(
        'useIntlayer("home"); getIntlayer(`about-page`); t(\'nav:links.docs\')'
      )
    ).toEqual(expect.arrayContaining(['home', 'about-page', 'nav']));
  });

  it('does not find a key that only starts another one', () => {
    expect(collectQuotedNames("useIntlayer('home-page')")).not.toContain(
      'home'
    );
  });
});

describe('collectNestedKeys', () => {
  it('finds nested dictionaries at any depth', () => {
    expect(
      collectNestedKeys({ card: [{ title: nest('shared', 'title') }] })
    ).toEqual(['shared']);
    expect(collectNestedKeys({ title: nest('shared') })).toEqual(['shared']);
  });
});

describe('isTraceableKey', () => {
  it('rejects keys the source scan cannot find', () => {
    expect(isTraceableKey('home-page')).toBe(true);
    expect(isTraceableKey('home page')).toBe(false);
  });
});
