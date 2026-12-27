import { describe, expect, it } from 'bun:test';
import type { IncomingAnalyticsEvent } from '@/types/analytics.types';
import { collectJourneySteps, normalizePagePath } from './journey.service';

const pageView = (
  url: string,
  t: number,
  locale = 'en'
): IncomingAnalyticsEvent => ({ type: 'page_view', url, t, locale });

describe('normalizePagePath', () => {
  it('gives every language of a page the same path', () => {
    const locales = ['en', 'fr', 'he-IL'];

    expect(normalizePagePath('/pricing', locales)).toBe('/pricing');
    expect(normalizePagePath('/fr/pricing/', locales)).toBe('/pricing');
    expect(normalizePagePath('/he-il/pricing', locales)).toBe('/pricing');
    expect(normalizePagePath('/fr', locales)).toBe('/');
    expect(normalizePagePath('/', locales)).toBe('/');
  });

  it('keeps a first segment that is not a locale', () => {
    expect(normalizePagePath('/free/fr', ['fr'])).toBe('/free/fr');
    expect(normalizePagePath('/pricing', [''])).toBe('/pricing');
  });
});

describe('collectJourneySteps', () => {
  it('orders pages and goals and drops the rest', () => {
    const steps = collectJourneySteps(
      [
        { type: 'conversion', goal: 'signup', url: '/fr', t: 30, locale: 'fr' },
        pageView('/fr/pricing', 20, 'fr'),
        pageView('/', 10),
        { type: 'content_exposure', url: '/', t: 15, locale: 'en' },
      ],
      ['en', 'fr']
    );

    expect(steps.map(({ type, value }) => `${type}:${value}`)).toEqual([
      'page:/',
      'page:/pricing',
      'goal:signup',
    ]);
  });

  it('counts a repeated page once, unless its language changed', () => {
    const steps = collectJourneySteps(
      [pageView('/', 1), pageView('/', 2), pageView('/fr', 3, 'fr')],
      ['en', 'fr']
    );

    expect(steps.map(({ locale }) => locale)).toEqual(['en', 'fr']);
  });
});
