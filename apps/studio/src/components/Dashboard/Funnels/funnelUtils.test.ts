import { describe, expect, it } from 'bun:test';
import type {
  FunnelStep,
  FunnelTarget,
} from '@intlayer/backend-contract/analytics';
import {
  applyDrop,
  buildFlowPath,
  findBiggestLoss,
  findWeakSteps,
  formatDuration,
  getDropPlace,
  parseTypedPage,
  removeTarget,
} from './funnelUtils';

const page = (value: string): FunnelTarget => ({ type: 'page', value });
const step = (id: string): FunnelStep => ({ id, targets: [page(`/${id}`)] });
const STEPS = [step('a'), step('b'), step('c')];
const ids = (steps: FunnelStep[]) => steps.map(({ id }) => id).join('');

describe('getDropPlace', () => {
  const bounds = [
    { stepId: 'a', top: 0, bottom: 100 },
    { stepId: 'b', top: 140, bottom: 240 },
  ];
  const target = { kind: 'target', target: page('/x') } as const;

  it('inserts at the edges and between steps, joins in the middle', () => {
    expect(getDropPlace(target, bounds, 10)).toEqual({
      kind: 'insert',
      index: 0,
    });
    expect(getDropPlace(target, bounds, 50)).toEqual({
      kind: 'merge',
      stepId: 'a',
    });
    expect(getDropPlace(target, bounds, 90)).toEqual({
      kind: 'insert',
      index: 1,
    });
    expect(getDropPlace(target, bounds, 120)).toEqual({
      kind: 'insert',
      index: 1,
    });
    expect(getDropPlace(target, bounds, 500)).toEqual({
      kind: 'insert',
      index: 2,
    });
    expect(getDropPlace(target, [], 5)).toEqual({ kind: 'insert', index: 0 });
  });

  it('never joins two steps', () => {
    const item = { kind: 'step', stepId: 'b' } as const;

    expect(getDropPlace(item, bounds, 49)).toEqual({
      kind: 'insert',
      index: 0,
    });
    expect(getDropPlace(item, bounds, 50)).toEqual({
      kind: 'insert',
      index: 1,
    });
  });
});

describe('applyDrop', () => {
  const move = (stepId: string, index: number) =>
    applyDrop(STEPS, { kind: 'step', stepId }, { kind: 'insert', index });

  it('moves a step both ways, and leaves it in place', () => {
    expect(ids(move('a', 2))).toBe('bac');
    expect(ids(move('a', 3))).toBe('bca');
    expect(ids(move('c', 0))).toBe('cab');
    expect(move('b', 1)).toBe(STEPS);
    expect(move('b', 2)).toBe(STEPS);
  });

  it('inserts a page as a step, up to ten steps', () => {
    const item = { kind: 'target', target: page('/x') } as const;
    const steps = applyDrop(STEPS, item, { kind: 'insert', index: 1 });

    expect(steps.map(({ targets }) => targets[0]?.value)).toEqual([
      '/a',
      '/x',
      '/b',
      '/c',
    ]);

    const fullSteps = Array.from({ length: 10 }, (_, index) =>
      step(`${index}`)
    );
    expect(applyDrop(fullSteps, item, { kind: 'insert', index: 0 })).toBe(
      fullSteps
    );
  });

  it('adds a choice to a step once', () => {
    const place = { kind: 'merge', stepId: 'a' } as const;
    const steps = applyDrop(
      STEPS,
      { kind: 'target', target: page('/x') },
      place
    );

    expect(steps[0]?.targets).toEqual([page('/a'), page('/x')]);
    expect(
      applyDrop(steps, { kind: 'target', target: page('/x') }, place)
    ).toBe(steps);
  });
});

describe('removeTarget', () => {
  it('removes the step with its last choice', () => {
    expect(ids(removeTarget(STEPS, 'b', page('/b')))).toBe('ac');
  });
});

describe('parseTypedPage', () => {
  it('accepts paths only', () => {
    expect(parseTypedPage(' blog/* ')).toEqual(page('/blog/*'));
    expect(parseTypedPage('/pricing')).toEqual(page('/pricing'));
    expect(parseTypedPage('pricing')).toBeNull();
    expect(parseTypedPage('/a b')).toBeNull();
    expect(parseTypedPage('')).toBeNull();
  });
});

describe('findWeakSteps', () => {
  it('flags a language clearly below the others', () => {
    const rows = [
      { key: 'en', visits: [1000, 500, 100] },
      { key: 'fr', visits: [500, 250, 50] },
      { key: 'ja', visits: [400, 60, 12] },
    ];

    expect(rows.map((row) => findWeakSteps(row, rows))).toEqual([[], [], [1]]);
  });

  it('says nothing with too few visits or nothing to compare', () => {
    const small = { key: 'ja', visits: [10, 0] };
    const large = { key: 'en', visits: [1000, 900] };

    expect(findWeakSteps(small, [small, large])).toEqual([]);
    expect(findWeakSteps(large, [large])).toEqual([]);
  });
});

describe('formatDuration', () => {
  it('uses the largest unit', () => {
    expect(formatDuration(42, 'en')).toBe('42 sec');
    expect(formatDuration(185, 'en')).toBe('3 min');
    expect(formatDuration(7200, 'en')).toBe('2 hr');
  });
});

describe('findBiggestLoss', () => {
  it('finds the step that loses the most visits', () => {
    expect(findBiggestLoss([100, 60, 50, 0])).toBe(2);
  });

  it('needs two losses to compare', () => {
    expect(findBiggestLoss([100, 60])).toBeNull();
    expect(findBiggestLoss([5, 5, 5])).toBeNull();
    expect(findBiggestLoss([])).toBeNull();
  });
});

describe('buildFlowPath', () => {
  it('narrows from a step to the next, around the center', () => {
    expect(buildFlowPath([1, 0.5])).toBe(
      'M0 0 H40 C70 0 70 25 100 25 H200 V75 H100 C70 75 70 100 40 100 H0 Z'
    );
  });

  it('keeps a line for the steps without visits', () => {
    expect(buildFlowPath([0])).toBe('M0 49.5 H100 V50.5 H0 Z');
    expect(buildFlowPath([])).toBe('');
  });
});
