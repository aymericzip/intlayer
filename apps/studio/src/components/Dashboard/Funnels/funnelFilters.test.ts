import { describe, expect, it } from 'bun:test';
import type {
  FunnelAPI,
  FunnelTarget,
} from '@intlayer/backend-contract/analytics';
import {
  EMPTY_FUNNEL_FILTERS,
  filterFunnels,
  getUsedTargets,
} from './funnelFilters';

const funnel = (
  name: string,
  ...targets: FunnelTarget[]
): Pick<FunnelAPI, 'name' | 'steps'> => ({
  name,
  steps: targets.map((target, index) => ({
    id: `${index}`,
    targets: [target],
  })),
});
const FUNNELS = [
  funnel(
    'Sign up',
    { type: 'page', value: '/pricing' },
    { type: 'goal', value: 'signup' }
  ),
  funnel(
    'Purchase',
    { type: 'page', value: '/pricing' },
    { type: 'goal', value: 'purchase' }
  ),
  funnel('Docs', { type: 'page', value: '/doc' }),
];
const getNames = (search: string, filters = EMPTY_FUNNEL_FILTERS) =>
  filterFunnels(FUNNELS, search, filters).map(({ name }) => name);

describe('filterFunnels', () => {
  it('searches the names and the steps', () => {
    expect(getNames('')).toEqual(['Sign up', 'Purchase', 'Docs']);
    expect(getNames(' SIGN UP ')).toEqual(['Sign up']);
    expect(getNames('/pricing')).toEqual(['Sign up', 'Purchase']);
    expect(getNames('unknown')).toEqual([]);
  });

  it('accepts any value of a filter, and requires every filter', () => {
    expect(
      getNames('', { signals: ['signup', 'purchase'], pages: [] })
    ).toEqual(['Sign up', 'Purchase']);
    expect(getNames('', { signals: ['signup'], pages: ['/doc'] })).toEqual([]);
  });
});

it('lists the pages and signals in use once', () => {
  expect(getUsedTargets(FUNNELS, 'page')).toEqual(['/doc', '/pricing']);
  expect(getUsedTargets(FUNNELS, 'goal')).toEqual(['purchase', 'signup']);
});
