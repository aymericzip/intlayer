import { describe, expect, it } from 'bun:test';
import { currency } from './currency';

describe('currency', () => {
  it('shows two decimals by default', () => {
    expect(currency(1234.5, { locale: 'en' })).toBe('$1,234.50');
  });

  it('accepts a maximum of decimals below the default minimum', () => {
    expect(currency(45, { locale: 'en', maximumFractionDigits: 0 })).toBe(
      '$45'
    );
  });

  it('accepts a minimum of decimals above the default maximum', () => {
    expect(currency(45, { locale: 'en', minimumFractionDigits: 3 })).toBe(
      '$45.000'
    );
  });
});
