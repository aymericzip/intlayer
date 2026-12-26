import { describe, expect, it } from 'bun:test';
import { FRENCH, SPANISH } from '@intlayer/types/locales';
import { getAccessKeyLocales } from './memberAccess';

describe('getAccessKeyLocales', () => {
  it('keeps the locales of the key for an owner without limit', () => {
    expect(getAccessKeyLocales(null, null, ['project_user'])).toBeNull();
    expect(getAccessKeyLocales([FRENCH], null, ['project_user'])).toEqual([
      FRENCH,
    ]);
  });

  it('never exceeds the locales of a limited owner', () => {
    expect(getAccessKeyLocales(null, [FRENCH], ['project_user'])).toEqual([
      FRENCH,
    ]);
    expect(
      getAccessKeyLocales([FRENCH, SPANISH], [FRENCH], ['project_user'])
    ).toEqual([FRENCH]);
  });

  it('ignores the former limits of an admin', () => {
    expect(getAccessKeyLocales(null, [FRENCH], ['project_admin'])).toBeNull();
  });
});
