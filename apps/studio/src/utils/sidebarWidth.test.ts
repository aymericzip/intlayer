import { describe, expect, it } from 'bun:test';
import {
  DEFAULT_SIDEBAR_WIDTH,
  MAX_SIDEBAR_WIDTH,
  MIN_SIDEBAR_WIDTH,
  parseSidebarWidth,
} from '#utils/sidebarWidth';

describe('parseSidebarWidth', () => {
  it('keeps a width within the limits', () => {
    expect(parseSidebarWidth(300)).toBe(300);
  });

  it('clamps a width out of the limits', () => {
    expect(parseSidebarWidth(10)).toBe(MIN_SIDEBAR_WIDTH);
    expect(parseSidebarWidth(5000)).toBe(MAX_SIDEBAR_WIDTH);
  });

  it('falls back to the default for anything else', () => {
    expect(parseSidebarWidth('300')).toBe(DEFAULT_SIDEBAR_WIDTH);
    expect(parseSidebarWidth(Number.NaN)).toBe(DEFAULT_SIDEBAR_WIDTH);
    expect(parseSidebarWidth(null)).toBe(DEFAULT_SIDEBAR_WIDTH);
  });
});
