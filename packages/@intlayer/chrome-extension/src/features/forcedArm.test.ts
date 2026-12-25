import { describe, expect, it } from 'bun:test';
import { getForcedArm, getForcedArmUrl, getUnforcedUrl } from './forcedArm';

const pageUrl = 'https://example.com/pricing?plan=pro';

describe('forcedArm', () => {
  it('forces an arm, keeping the query of the page', () => {
    const forcedUrl = getForcedArmUrl(pageUrl, 'hero', 'short');

    expect(new URL(forcedUrl).searchParams.get('plan')).toBe('pro');
    expect(getForcedArm(forcedUrl, 'hero')).toBe('short');
    expect(getForcedArm(forcedUrl, 'other')).toBeUndefined();
    expect(getUnforcedUrl(forcedUrl)).toBe(pageUrl);
  });

  it('reads boolean arms as booleans', () => {
    expect(getForcedArm(getForcedArmUrl(pageUrl, 'beta', true), 'beta')).toBe(
      true
    );
  });
});
