import { describe, expect, it } from 'bun:test';
import type { FlagDefinition } from '@intlayer/types/flag';
import {
  buildFlagDefinitions,
  evaluateFlag,
  evaluateFlags,
  FLAG_BUCKET_COUNT,
  getBucket,
  getDictionaryFlagKeys,
  getFlagContentVariant,
  matchesFlagAudience,
} from './evaluateFlag';

const visitorIds = Array.from(
  { length: 20_000 },
  (_, index) => `visitor-${index}`
);

describe('getBucket', () => {
  it('is stable and spreads visitors evenly', () => {
    expect(getBucket('visitor-1', 'beta')).toBe(getBucket('visitor-1', 'beta'));

    const lowerHalf = visitorIds.filter(
      (visitorId) => getBucket(visitorId, 'beta') < FLAG_BUCKET_COUNT / 2
    ).length;

    expect(Math.abs(lowerHalf / visitorIds.length - 0.5)).toBeLessThan(0.02);
  });

  it('gives independent buckets to two salts', () => {
    const sameHalf = visitorIds.filter(
      (visitorId) =>
        getBucket(visitorId, 'first') < FLAG_BUCKET_COUNT / 2 ===
        getBucket(visitorId, 'second') < FLAG_BUCKET_COUNT / 2
    ).length;

    expect(Math.abs(sameHalf / visitorIds.length - 0.5)).toBeLessThan(0.02);
  });
});

describe('getBucket across experiments', () => {
  it('keeps the arms of any two salts uncorrelated', () => {
    const sampleIds = visitorIds.slice(0, 4_000);
    const arms = Array.from({ length: 150 }, (_, index) =>
      sampleIds.map((visitorId) =>
        getBucket(visitorId, `experiment-${index}`) < FLAG_BUCKET_COUNT / 2
          ? 1
          : -1
      )
    );
    let highestCorrelation = 0;

    for (const [index, firstArms] of arms.entries()) {
      for (const secondArms of arms.slice(index + 1)) {
        const agreement = firstArms.reduce<number>(
          (sum, arm, visitorIndex) =>
            sum + arm * (secondArms[visitorIndex] ?? 0),
          0
        );

        highestCorrelation = Math.max(
          highestCorrelation,
          Math.abs(agreement / sampleIds.length)
        );
      }
    }

    expect(highestCorrelation).toBeLessThan(0.1);
  });
});

describe('matchesFlagAudience', () => {
  it('matches every criterion, locales by prefix', () => {
    expect(matchesFlagAudience(undefined, {})).toBe(true);
    expect(matchesFlagAudience({ locales: ['fr'] }, { locale: 'fr-CA' })).toBe(
      true
    );
    expect(matchesFlagAudience({ locales: ['fr'] }, { locale: 'en' })).toBe(
      false
    );
    expect(matchesFlagAudience({ locales: ['fr'] }, {})).toBe(false);
    expect(matchesFlagAudience({ countries: ['FR'] }, { country: 'fr' })).toBe(
      true
    );
    expect(
      matchesFlagAudience(
        { devices: ['mobile'], locales: ['en'] },
        { device: 'mobile', locale: 'fr' }
      )
    ).toBe(false);
  });

  it('matches URL patterns with `*`', () => {
    const audience = { urlPatterns: ['/blog/*', '/pricing'] };

    expect(matchesFlagAudience(audience, { url: '/blog/post-1' })).toBe(true);
    expect(matchesFlagAudience(audience, { url: '/pricing' })).toBe(true);
    expect(matchesFlagAudience(audience, { url: '/pricing/team' })).toBe(false);
    expect(
      matchesFlagAudience(
        { urlPatterns: ['/*/checkout'] },
        { url: '/fr/checkout' }
      )
    ).toBe(true);
  });

  it('never lets a pattern suffix overlap its prefix', () => {
    expect(matchesFlagAudience({ urlPatterns: ['/a*a'] }, { url: '/a' })).toBe(
      false
    );
    expect(
      matchesFlagAudience({ urlPatterns: ['/a*a'] }, { url: '/aba' })
    ).toBe(true);
  });
});

describe('evaluateFlag', () => {
  it('serves the value of the environment without rules', () => {
    expect(evaluateFlag('beta', false, undefined, {})).toEqual({
      value: false,
    });
  });

  it('applies the first matching target rule', () => {
    const definition: FlagDefinition = {
      rules: [
        { kind: 'target', when: { locales: ['fr'] }, value: 'list' },
        { kind: 'target', when: {}, value: 'table' },
      ],
    };

    expect(
      evaluateFlag('layout', 'grid', definition, { locale: 'fr' })
    ).toEqual({ value: 'list', ruleIndex: 0 });
    expect(
      evaluateFlag('layout', 'grid', definition, { locale: 'en' })
    ).toEqual({ value: 'table', ruleIndex: 1 });
  });

  it('rolls out to the percentage, keeping visitors when it grows', () => {
    const decide = (percentage: number, visitorId: string) =>
      evaluateFlag(
        'beta',
        false,
        { rules: [{ kind: 'rollout', percentage, value: true }] },
        { visitorId }
      ).value;

    const enabledAt20 = visitorIds.filter((visitorId) => decide(20, visitorId));

    expect(Math.abs(enabledAt20.length / visitorIds.length - 0.2)).toBeLessThan(
      0.02
    );
    expect(enabledAt20.every((visitorId) => decide(50, visitorId))).toBe(true);
    expect(decide(0, 'visitor-1')).toBe(false);
    expect(decide(100, 'visitor-1')).toBe(true);
  });

  it('skips rollouts and experiments without a visitor id', () => {
    expect(
      evaluateFlag(
        'beta',
        false,
        { rules: [{ kind: 'rollout', percentage: 100, value: true }] },
        {}
      )
    ).toEqual({ value: false });
  });

  it('splits an experiment by weight and marks the control', () => {
    const definition: FlagDefinition = {
      rules: [
        {
          kind: 'experiment',
          experiment: 'copy-test',
          arms: [{ value: 'default' }, { value: 'urgent', weight: 3 }],
        },
      ],
    };

    const decisions = visitorIds.map((visitorId) =>
      evaluateFlag('copy', 'default', definition, { visitorId })
    );
    const urgentShare =
      decisions.filter((decision) => decision.value === 'urgent').length /
      decisions.length;

    expect(Math.abs(urgentShare - 0.75)).toBeLessThan(0.02);
    expect(
      decisions.every(
        (decision) =>
          decision.experiment === 'copy-test' &&
          decision.isControl === (decision.value === 'default')
      )
    ).toBe(true);
  });

  it('leaves visitors out of the allocation to the next rules', () => {
    const definition: FlagDefinition = {
      rules: [
        {
          kind: 'experiment',
          experiment: 'half',
          allocation: 50,
          arms: [{ value: true }, { value: false }],
        },
      ],
    };

    const outside = visitorIds
      .map((visitorId) => evaluateFlag('beta', true, definition, { visitorId }))
      .filter((decision) => decision.experiment === undefined);

    expect(Math.abs(outside.length / visitorIds.length - 0.5)).toBeLessThan(
      0.02
    );
    expect(outside.every((decision) => decision.value === true)).toBe(true);
  });

  it('serves a forced value of the right type, never measured', () => {
    expect(
      evaluateFlag('beta', false, undefined, { forced: { beta: true } })
    ).toEqual({ value: true, isForced: true });
    expect(
      evaluateFlag('beta', false, undefined, { forced: { beta: 'yes' } })
    ).toEqual({ value: false });
  });
});

describe('rollout stability', () => {
  it('keeps the visitors of a rollout with an id when rules are added before it', () => {
    const rollout = {
      kind: 'rollout' as const,
      id: 'r1',
      percentage: 30,
      value: true,
    };
    const shiftedDefinition: FlagDefinition = {
      rules: [
        { kind: 'target', when: { locales: ['xx'] }, value: false },
        rollout,
      ],
    };

    expect(
      visitorIds.every(
        (visitorId) =>
          evaluateFlag('beta', false, { rules: [rollout] }, { visitorId })
            .value ===
          evaluateFlag('beta', false, shiftedDefinition, { visitorId }).value
      )
    ).toBe(true);
  });
});

describe('evaluateFlags', () => {
  it('decides every flag', () => {
    expect(
      evaluateFlags(
        { beta: false, layout: 'grid' },
        { beta: { rules: [{ kind: 'target', when: {}, value: true }] } },
        {}
      )
    ).toEqual({
      beta: { value: true, ruleIndex: 0 },
      layout: { value: 'grid' },
    });
  });
});

describe('content binding', () => {
  it('maps a flag value to the variant to serve', () => {
    expect(getFlagContentVariant('new-hero', true)).toBe('new-hero');
    expect(getFlagContentVariant('new-hero', false)).toBeUndefined();
    expect(getFlagContentVariant('copy', 'urgent')).toBe('urgent');
    expect(getFlagContentVariant('copy', 'default')).toBeUndefined();
  });

  it('indexes the flag driving each dictionary', () => {
    expect(
      getDictionaryFlagKeys({
        copy: { content: { dictionaries: ['cta', 'summary'] } },
        beta: { rules: [] },
      })
    ).toEqual(
      new Map([
        ['cta', 'copy'],
        ['summary', 'copy'],
      ])
    );
  });
});

describe('buildFlagDefinitions', () => {
  it('gives each flag the rules and content of its experiments, in order', () => {
    const target = {
      kind: 'target' as const,
      when: { locales: ['fr'] },
      value: 'urgent',
    };
    const experiment = {
      kind: 'experiment' as const,
      experiment: 'copy-test',
      arms: [{ value: 'default' }, { value: 'urgent' }],
    };

    expect(
      buildFlagDefinitions({
        'copy-fr': { flag: 'copy', rules: [target], dictionaries: ['cta'] },
        'copy-test': {
          flag: 'copy',
          rules: [experiment],
          dictionaries: ['summary'],
          database: ['post'],
        },
        empty: { flag: 'beta' },
      })
    ).toEqual({
      copy: {
        rules: [target, experiment],
        content: { dictionaries: ['cta', 'summary'], tables: ['post'] },
      },
    });
  });

  it('names an unnamed experiment rule after its experiment, and gives rollouts their position as id', () => {
    expect(
      buildFlagDefinitions({
        'copy-fr': {
          flag: 'copy',
          rules: [{ kind: 'target', when: {}, value: 'urgent' }],
        },
        'copy-test': {
          flag: 'copy',
          rules: [
            { kind: 'rollout', percentage: 10, value: 'urgent' },
            { kind: 'experiment', arms: [{ value: 'default' }] },
          ],
        },
      }).copy?.rules
    ).toEqual([
      { kind: 'target', when: {}, value: 'urgent' },
      { id: '1', kind: 'rollout', percentage: 10, value: 'urgent' },
      {
        kind: 'experiment',
        experiment: 'copy-test',
        arms: [{ value: 'default' }],
      },
    ]);
  });

  it('returns no definition without experiments', () => {
    expect(buildFlagDefinitions(undefined)).toEqual({});
  });
});
