import type {
  FunnelAPI,
  FunnelTarget,
} from '@intlayer/backend-contract/analytics';

/** Filters of the funnels; an empty selection accepts every funnel. */
export type FunnelFilters = {
  /** Signals used by a step. */
  signals: string[];
  /** Pages used by a step. */
  pages: string[];
};

/** No filter applied. */
export const EMPTY_FUNNEL_FILTERS: FunnelFilters = { signals: [], pages: [] };

/** Number of filter values selected, shown on the filter button. */
export const countFunnelFilters = ({ signals, pages }: FunnelFilters): number =>
  signals.length + pages.length;

/** Pages or signals the steps of a funnel wait for. */
const getTargetValues = (
  { steps }: Pick<FunnelAPI, 'steps'>,
  type: FunnelTarget['type']
): string[] =>
  steps.flatMap(({ targets }) =>
    targets.filter((target) => target.type === type).map(({ value }) => value)
  );

/**
 * Pages or signals used by at least one funnel, sorted, to filter on.
 *
 * @param funnels - Every funnel.
 * @param type - Pages or signals.
 */
export const getUsedTargets = (
  funnels: Pick<FunnelAPI, 'steps'>[],
  type: FunnelTarget['type']
): string[] =>
  [...new Set(funnels.flatMap((funnel) => getTargetValues(funnel, type)))].sort(
    (first, second) => first.localeCompare(second)
  );

/** Whether a selection holds one of the values; an empty one accepts all. */
const accepts = (selection: string[], values: string[]): boolean =>
  selection.length === 0 || selection.some((value) => values.includes(value));

/**
 * Keeps the funnels matching the search, in their name or steps, and every
 * filter.
 *
 * @param funnels - Funnels to filter.
 * @param search - Searched text.
 * @param filters - Selected values per filter.
 */
export const filterFunnels = <Funnel extends Pick<FunnelAPI, 'name' | 'steps'>>(
  funnels: Funnel[],
  search: string,
  { signals, pages }: FunnelFilters
): Funnel[] => {
  const query = search.trim().toLowerCase();

  return funnels.filter((funnel) => {
    const funnelSignals = getTargetValues(funnel, 'goal');
    const funnelPages = getTargetValues(funnel, 'page');

    return (
      [funnel.name, ...funnelSignals, ...funnelPages].some((text) =>
        text.toLowerCase().includes(query)
      ) &&
      accepts(signals, funnelSignals) &&
      accepts(pages, funnelPages)
    );
  });
};
