import type { ExperimentAPI } from '@intlayer/backend-contract/experiment';
import { describe, expect, it } from 'vitest';
import {
  EMPTY_EXPERIMENT_DRAFT,
  filterExperiments,
  getAllowedTransitions,
  getArmShares,
  getAxisMaximum,
  getControlArm,
  getDefaultArms,
  getDictionaryVariantName,
  getDraftErrors,
  getExperimentKeyFromName,
  getFlagValues,
  getForcedPreviewQuery,
  getGoalSnippet,
  getLastReachableStepIndex,
  getSampleProgress,
  isExperimentStatus,
  renameDraft,
  sortExperiments,
  toExperimentBody,
} from './experimentUtils';

const arm = (value: string | boolean, weight = 1, isControl = false) => ({
  value,
  weight,
  isControl,
});

describe('experimentUtils', () => {
  it('derives a key from a name', () => {
    expect(getExperimentKeyFromName('  Été : CTA Checkout! ')).toBe(
      'ete-cta-checkout'
    );
  });

  it('computes the share of each arm', () => {
    expect(getArmShares([arm('a', 1), arm('b', 3)])).toEqual([25, 75]);
    expect(getArmShares([arm('a', 0), arm('b', 0)])).toEqual([50, 50]);
  });

  it('keeps the control, the first arm by default', () => {
    expect(getControlArm([arm('a'), arm('b', 1, true)])?.value).toBe('b');
    expect(getControlArm([arm('a'), arm('b')])?.value).toBe('a');
  });

  it('builds arms from the values of a flag', () => {
    expect(getDefaultArms(getFlagValues({ type: 'boolean' }), true)).toEqual([
      arm(false),
      arm(true, 1, true),
    ]);
  });

  it('only offers the transitions of the lifecycle', () => {
    expect(getAllowedTransitions('draft')).toEqual(['start', 'archive']);
    expect(getAllowedTransitions('archived')).toEqual([]);
  });

  it('blocks the steps of an incomplete draft', () => {
    expect(getDraftErrors(EMPTY_EXPERIMENT_DRAFT, 'target')).toEqual([
      'name-required',
      'target-required',
    ]);
    expect(
      getDraftErrors(
        { ...EMPTY_EXPERIMENT_DRAFT, arms: [arm('a'), arm('a')] },
        'arms'
      )
    ).toEqual(['control-required', 'arms-duplicate']);
    expect(getDraftErrors(EMPTY_EXPERIMENT_DRAFT, 'goals')).toEqual([
      'goal-key-required',
    ]);
    expect(
      getDraftErrors({ ...EMPTY_EXPERIMENT_DRAFT, goals: [] }, 'goals')
    ).toEqual(['goal-required']);
  });

  it('opens the steps up to the first incomplete one', () => {
    const draft = {
      ...EMPTY_EXPERIMENT_DRAFT,
      name: 'Hero',
      key: 'hero',
      flagKey: 'hero',
      arms: [arm('a', 1, true), arm('b')],
    };

    expect(getLastReachableStepIndex(EMPTY_EXPERIMENT_DRAFT)).toBe(0);
    expect(getLastReachableStepIndex(draft)).toBe(3);
    expect(
      getLastReachableStepIndex({
        ...draft,
        goals: draft.goals.map((goal) => ({ ...goal, key: 'signup' })),
      })
    ).toBe(4);
  });

  it('keeps a key edited by hand when the name changes', () => {
    const renamed = renameDraft(EMPTY_EXPERIMENT_DRAFT, 'Hero text');

    expect(renamed.key).toBe('hero-text');
    expect(renameDraft({ ...renamed, key: 'custom' }, 'Other').key).toBe(
      'custom'
    );
  });

  it('converts percentages and omits empty criteria', () => {
    const body = toExperimentBody({
      ...EMPTY_EXPERIMENT_DRAFT,
      name: ' Hero ',
      flagKey: 'hero',
      arms: [arm('a', 1, true), arm('b')],
      allocationPercent: 50,
      locales: ['fr'],
    });

    expect(body.allocation).toBe(0.5);
    expect(body.minimumDetectableEffect).toBe(0.05);
    expect(body.audience).toEqual({ locales: ['fr'] });
    expect(body).not.toHaveProperty('layer');
  });

  it('filters by search and status', () => {
    const experiments = [
      { name: 'Hero', key: 'hero', flagKey: 'hero-copy', status: 'running' },
      { name: 'Pricing', key: 'pricing', flagKey: 'plan', status: 'draft' },
    ] as unknown as Parameters<typeof filterExperiments>[0];

    expect(filterExperiments(experiments, 'hero', [])).toHaveLength(1);
    expect(filterExperiments(experiments, '', ['draft'])[0]?.key).toBe(
      'pricing'
    );
  });

  it('encodes the forcing query', () => {
    expect(getForcedPreviewQuery('hero-copy', 'urgent')).toBe(
      'intlayer_force=hero-copy%3Aurgent'
    );
  });

  it('reads the variant name of a dictionary', () => {
    expect(getDictionaryVariantName({ variant: 'urgent' })).toBe('urgent');
    expect(getDictionaryVariantName({})).toBe('default');
    expect(getDictionaryVariantName({ variant: { plan: 'pro' } })).toBe(
      'default'
    );
  });

  it('sorts the list, leaving the source untouched', () => {
    const experiments = [
      { name: 'beta', updatedAt: '2026-12-01T00:00:00Z' },
      {
        name: 'Alpha',
        updatedAt: '2026-12-03T00:00:00Z',
        summary: { exposed: 12, verdict: 'collecting' },
      },
    ] as ExperimentAPI[];
    const getNames = (...sort: Parameters<typeof sortExperiments>) =>
      sortExperiments(...sort).map((experiment) => experiment.name);

    expect(getNames(experiments, { sortBy: 'name', sortOrder: 'asc' })).toEqual(
      ['Alpha', 'beta']
    );
    expect(
      getNames(experiments, { sortBy: 'updated', sortOrder: 'desc' })
    ).toEqual(['Alpha', 'beta']);
    expect(
      getNames(experiments, { sortBy: 'exposed', sortOrder: 'asc' })
    ).toEqual(['beta', 'Alpha']);
    expect(experiments[0]?.name).toBe('beta');
  });

  it('rounds the top of the chart axis up', () => {
    expect(getAxisMaximum(0.0482)).toBeCloseTo(0.05);
    expect(getAxisMaximum(0.2)).toBeCloseTo(0.2);
    expect(getAxisMaximum(0)).toBe(1);
  });

  it('measures the sample on the smallest arm', () => {
    expect(getSampleProgress([{ exposed: 30 }, { exposed: 20 }], 80)).toEqual({
      collected: 20,
      required: 100,
    });
    expect(getSampleProgress([], 10)).toEqual({ collected: 0, required: 10 });
  });

  it('reports several goals with one tracker', () => {
    expect(getGoalSnippet('signup', 'order')).toBe(
      "const { track } = useTracker();\n\ntrack('signup');\ntrack('order');"
    );
  });

  it('recognizes the statuses of the history', () => {
    expect(isExperimentStatus('running')).toBe(true);
    expect(isExperimentStatus('1,1')).toBe(false);
  });
});
