import { describe, expect, it } from 'bun:test';
import { getSeriesColors } from './seriesColors';

describe('getSeriesColors', () => {
  it('keeps the brand colors and draws Intlayer in the text color', () => {
    expect(getSeriesColors(['next-intl', 'next-intlayer'])).toEqual([
      '#64b5dc',
      'var(--color-text)',
    ]);
  });

  it('never gives two lines the same color', () => {
    const colors = getSeriesColors([
      'i18next',
      'react-i18next',
      'next-i18next',
    ]);

    expect(colors[0]).toBe('#0b786e');
    expect(new Set(colors).size).toBe(3);
  });
});
