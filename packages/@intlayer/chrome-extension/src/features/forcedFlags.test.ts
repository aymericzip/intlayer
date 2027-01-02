import { describe, expect, it } from 'bun:test';
import { getForcedUrl, getUnforcedUrl, parseForcedFlags } from './forcedFlags';

const pageUrl = 'https://example.com/pricing?plan=pro';

describe('forcedFlags', () => {
  it('forces several flags, keeping the query of the page', () => {
    const forcedFlags = { hero: 'short', beta: true };
    const forcedUrl = getForcedUrl(pageUrl, forcedFlags);

    expect(new URL(forcedUrl).searchParams.get('plan')).toBe('pro');
    expect(parseForcedFlags(forcedUrl, null)).toEqual(forcedFlags);
    expect(getUnforcedUrl(forcedUrl)).toBe(pageUrl);
  });

  it('reads the values kept for the visit once the query is gone', () => {
    const storedFlags = JSON.stringify({ hero: 'long' });

    expect(parseForcedFlags(pageUrl, storedFlags)).toEqual({ hero: 'long' });
    expect(
      parseForcedFlags(getForcedUrl(pageUrl, { hero: 'short' }), storedFlags)
    ).toEqual({ hero: 'short' });
  });

  it('ignores a missing or unreadable entry', () => {
    expect(parseForcedFlags(pageUrl, null)).toEqual({});
    expect(parseForcedFlags(pageUrl, '{')).toEqual({});
  });
});
