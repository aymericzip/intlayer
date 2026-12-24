import { expect, it } from 'bun:test';
import { sortLocaleInsights } from './sortLocaleInsights';

it('puts the default locale first, then the least translated ones', () => {
  const localeInsights = [
    { locale: 'fr', completionRate: 1, isDefault: false },
    { locale: 'de', completionRate: 0.2, isDefault: false },
    { locale: 'en', completionRate: 1, isDefault: true },
    { locale: 'ja', completionRate: 0.2, isDefault: false },
  ];

  expect(
    sortLocaleInsights(localeInsights).map(({ locale }) => locale)
  ).toEqual(['en', 'de', 'ja', 'fr']);
  // The query cache owns the source array
  expect(localeInsights[0]?.locale).toBe('fr');
});
