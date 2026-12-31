import { describe, expect, it } from 'bun:test';
import type {
  FunnelSegment,
  FunnelStep,
} from '@intlayer/backend-contract/analytics';
import type { AnalyticsJourneyStep } from '@/types/analytics.types';
import { buildTargetOptions } from './funnel.service';
import {
  createFunnelAccumulator,
  type FunnelVisit,
  matchesPattern,
} from './funnelReport';

/** Visit with one entry every ten seconds; `!name` is a goal. */
const visit = (
  entries: string[],
  locale = 'en',
  country = 'US'
): FunnelVisit => ({
  country,
  steps: entries.map((entry, index): AnalyticsJourneyStep => ({
    type: entry.startsWith('!') ? 'goal' : 'page',
    value: entry.replace('!', ''),
    locale,
    at: new Date(index * 10_000),
  })),
});

const step = (id: string, ...values: string[]): FunnelStep => ({
  id,
  targets: values.map((value) => ({
    type: value.startsWith('!') ? 'goal' : 'page',
    value: value.replace('!', ''),
  })),
});

const SALES_STEPS = [
  step('home', '/'),
  step('pricing', '/pricing', '/plans'),
  step('signup', '!signup'),
];

const run = (
  visits: FunnelVisit[],
  steps = SALES_STEPS,
  segment?: FunnelSegment
) => {
  const accumulator = createFunnelAccumulator(steps, {
    locales: ['en', 'fr'],
    segment,
  });
  visits.forEach(accumulator.addVisit);

  return accumulator.getResult();
};

describe('matchesPattern', () => {
  it.each<[string, string, boolean]>([
    ['/pricing', '/pricing', true],
    ['/pricing', '/pricing/pro', false],
    ['/blog/*', '/blog/a/b', true],
    ['/blog/*', '/blog', false],
    ['*', '/', true],
    ['/a*a', '/a', false],
    ['/*/edit', '/posts/1/edit', true],
    ['/*b*b', '/ab', false],
    ['/a.c', '/abc', false],
  ])('%s on %s → %p', (pattern, value, isMatching) => {
    expect(matchesPattern(pattern, value)).toBe(isMatching);
  });

  it('stays fast on a pattern full of wildcards', () => {
    const startedAt = performance.now();

    expect(matchesPattern(`${'*a'.repeat(200)}*b`, 'a'.repeat(512))).toBe(
      false
    );
    expect(performance.now() - startedAt).toBeLessThan(100);
  });
});

describe('createFunnelAccumulator', () => {
  it('counts the visits that reach each step in order', () => {
    const { steps } = run([
      visit(['/', '/about', '/pricing', '!signup']),
      visit(['/', '/plans']),
      visit(['/']),
      // Never enters: the first step is missing
      visit(['/pricing', '!signup']),
      // Out of order: pricing came before the home page
      visit(['/pricing', '/', '!signup']),
    ]);

    expect(steps.map(({ visits }) => visits)).toEqual([4, 2, 1]);
  });

  it('counts a visit once and measures the time between steps', () => {
    const { steps } = run([
      visit(['/', '/about', '/pricing', '/', '/pricing']),
    ]);

    expect(steps.map(({ visits }) => visits)).toEqual([1, 1, 0]);
    expect(steps.map(({ medianSeconds }) => medianSeconds)).toEqual([
      null,
      20,
      null,
    ]);
  });

  it('needs one page view per step', () => {
    const { steps } = run([visit(['/'])], [step('a', '/'), step('b', '/')]);

    expect(steps.map(({ visits }) => visits)).toEqual([1, 0]);
  });

  it('tells what the lost visits did next', () => {
    const { steps } = run([
      visit(['/', '/about', '/faq']),
      visit(['/', '/about']),
      visit(['/']),
    ]);

    expect(steps[0]?.exits).toEqual([
      { target: { type: 'page', value: '/about' }, visits: 2 },
      { target: null, visits: 1 },
    ]);
    expect(steps[2]?.exits).toEqual([]);
  });

  it('compares languages and countries, whatever the segment', () => {
    const visits = [
      visit(['/', '/pricing', '!signup'], 'en', 'US'),
      visit(['/', '/pricing'], 'fr', 'FR'),
      visit(['/'], 'fr', 'BE'),
    ];
    const segment = { dimension: 'locale', key: 'fr' } as const;
    const report = run(visits, SALES_STEPS, segment);

    expect(report.steps.map(({ visits: count }) => count)).toEqual([2, 1, 0]);
    expect(report.byLocale).toEqual([
      { key: 'fr', visits: [2, 1, 0] },
      { key: 'en', visits: [1, 1, 1] },
    ]);
    expect(report.byCountry).toHaveLength(3);
  });

  it('keeps the visits that start in the selected languages', () => {
    const accumulator = createFunnelAccumulator(SALES_STEPS, {
      locales: ['en', 'fr'],
      entryLocales: ['fr'],
    });
    accumulator.addVisit(visit(['/', '/pricing', '!signup'], 'en', 'US'));
    accumulator.addVisit(visit(['/', '/pricing'], 'fr', 'FR'));
    const { steps, byLocale, byCountry } = accumulator.getResult();

    expect(steps.map(({ visits: count }) => count)).toEqual([1, 1, 0]);
    expect(byLocale.map(({ key }) => key)).toEqual(['fr']);
    expect(byCountry.map(({ key }) => key)).toEqual(['FR']);
  });

  it('keeps the visits that start on the selected domains', () => {
    const accumulator = createFunnelAccumulator(SALES_STEPS, {
      entryDomains: ['example.cn'],
    });
    const { steps: journeySteps, ...otherFields } = visit(['/', '/pricing']);
    const withDomain = (domain: string) => ({
      ...otherFields,
      steps: journeySteps.map((step) => ({ ...step, domain })),
    });

    accumulator.addVisit(withDomain('example.cn'));
    accumulator.addVisit(withDomain('example.com'));
    accumulator.addVisit(visit(['/', '/pricing']));

    expect(
      accumulator.getResult().steps.map(({ visits: count }) => count)
    ).toEqual([1, 1, 0]);
  });

  it('compares the attributes of the users, and limits the steps to one', () => {
    const visits = [
      { ...visit(['/', '/pricing', '!signup']), session: { age: '25-34' } },
      { ...visit(['/']), session: { age: '65+', gender: 'female' } },
      visit(['/', '/pricing']),
    ];
    const { steps, byAttribute } = run(visits, SALES_STEPS, {
      dimension: 'attribute',
      name: 'age',
      key: '25-34',
    });

    expect(steps.map(({ visits: count }) => count)).toEqual([1, 1, 1]);
    expect(byAttribute).toEqual([
      {
        name: 'age',
        rows: [
          { key: '25-34', visits: [1, 1, 1] },
          { key: '65+', visits: [1, 0, 0] },
        ],
      },
      { name: 'gender', rows: [{ key: 'female', visits: [1, 0, 0] }] },
    ]);
  });

  it('reads a step typed with a locale prefix as the page in any language', () => {
    const { steps } = run([visit(['/pricing'])], [step('a', '/fr/pricing/')]);

    expect(steps[0]?.visits).toBe(1);
  });
});

describe('buildTargetOptions', () => {
  it('merges the languages of a page', () => {
    expect(
      buildTargetOptions(
        [
          { url: '/fr/pricing', locale: 'fr', count: 5 },
          { url: '/pricing', locale: 'en', count: 3 },
          { url: '/about', locale: 'en', count: 6 },
        ],
        ['en', 'fr']
      )
    ).toEqual([
      { type: 'page', value: '/pricing', count: 8, locales: ['fr', 'en'] },
      { type: 'page', value: '/about', count: 6, locales: ['en'] },
    ]);
  });
});
