import { describe, expect, it } from 'bun:test';
import { formatSeconds, toBrewSeconds } from './brewTime';

describe('toBrewSeconds', () => {
  it('reads the attribute', () => {
    expect(toBrewSeconds('4')).toBe(240);
    expect(toBrewSeconds('0.5')).toBe(30);
  });

  it('falls back while the attribute is being typed', () => {
    for (const minutes of [undefined, '', 'a', '-1', '500']) {
      expect(toBrewSeconds(minutes)).toBe(180);
    }
  });
});

describe('formatSeconds', () => {
  it('pads the seconds', () => {
    expect(formatSeconds(180)).toBe('3:00');
    expect(formatSeconds(65)).toBe('1:05');
  });
});
