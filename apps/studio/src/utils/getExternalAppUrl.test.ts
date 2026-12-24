import { describe, expect, it } from 'bun:test';
import { getExternalAppUrl } from './getExternalAppUrl';

const origin = 'https://studio.intlayer.org';

describe('getExternalAppUrl', () => {
  it('returns the page of another app', () => {
    expect(
      getExternalAppUrl('https://showcase.intlayer.org/project/1', origin)
    ).toBe('https://showcase.intlayer.org/project/1');
  });

  it('ignores targets of this app', () => {
    expect(getExternalAppUrl('/dashboard', origin)).toBeUndefined();
    expect(getExternalAppUrl(`${origin}/projects`, origin)).toBeUndefined();
  });

  it('ignores missing and non web targets', () => {
    expect(getExternalAppUrl(undefined, origin)).toBeUndefined();
    expect(getExternalAppUrl('javascript:alert(1)', origin)).toBeUndefined();
  });
});
