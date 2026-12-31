import type {
  FunnelBreakdownRow,
  FunnelSegment,
  FunnelStep,
  FunnelStepResult,
  FunnelTarget,
} from '@intlayer/backend-contract/analytics';
import type {
  AnalyticsJourney,
  AnalyticsJourneyStep,
} from '@/types/analytics.types';
import { normalizePagePath } from './journey.service';

/** Most frequent continuations listed after a step. */
export const MAX_EXITS_PER_STEP = 5;

/** Visit read by a funnel. */
export type FunnelVisit = Pick<
  AnalyticsJourney,
  'country' | 'session' | 'steps'
>;

/**
 * Whether a value matches a pattern where `*` stands for any characters.
 * Linear on purpose: the pattern comes from the user.
 *
 * @param pattern - Text with zero or more `*`.
 * @param value - Text to test.
 */
export const matchesPattern = (pattern: string, value: string): boolean => {
  const [prefix = '', ...parts] = pattern.split('*');

  if (parts.length === 0) return pattern === value;

  const suffix = parts.pop() ?? '';

  if (
    value.length < prefix.length + suffix.length ||
    !value.startsWith(prefix) ||
    !value.endsWith(suffix)
  ) {
    return false;
  }

  const end = value.length - suffix.length;
  let position = prefix.length;

  for (const part of parts) {
    const index = value.indexOf(part, position);

    if (index === -1 || index + part.length > end) return false;
    position = index + part.length;
  }

  return true;
};

/** Whether a page or goal of a visit is one the step waits for. */
const matchesTargets = (
  { type, value }: AnalyticsJourneyStep,
  targets: FunnelTarget[]
): boolean =>
  targets.some(
    (target) =>
      target.type === type &&
      (type === 'page'
        ? matchesPattern(target.value, value)
        : target.value === value)
  );

/**
 * Positions in a visit where each step was reached, in order. Other pages may
 * come in between; the list stops at the first step missed.
 *
 * @param journeySteps - Pages and goals of the visit, oldest first.
 * @param steps - Steps of the funnel.
 */
export const findReachedPositions = (
  journeySteps: AnalyticsJourneyStep[],
  steps: FunnelStep[]
): number[] => {
  const positions: number[] = [];

  for (const { targets } of steps) {
    const start = (positions.at(-1) ?? -1) + 1;
    const position = journeySteps.findIndex(
      (journeyStep, index) =>
        index >= start && matchesTargets(journeyStep, targets)
    );

    if (position === -1) break;
    positions.push(position);
  }

  return positions;
};

/** Median of a list, `null` when empty. */
const getMedian = (values: number[]): number | null => {
  if (values.length === 0) return null;

  const sorted = [...values].sort((first, second) => first - second);
  const middle = Math.floor(sorted.length / 2);

  return sorted.length % 2 === 1
    ? (sorted[middle] ?? null)
    : ((sorted[middle - 1] ?? 0) + (sorted[middle] ?? 0)) / 2;
};

/** Rows of a breakdown, most visits at the first step first. */
const toBreakdownRows = (
  visitsByKey: Map<string, number[]>
): FunnelBreakdownRow[] =>
  [...visitsByKey]
    .map(([key, visits]) => ({ key, visits }))
    .sort(
      (first, second) =>
        (second.visits[0] ?? 0) - (first.visits[0] ?? 0) ||
        first.key.localeCompare(second.key)
    );

/**
 * Accumulates visits into the figures of a funnel, one visit at a time so the
 * whole window never sits in memory.
 *
 * @param steps - Steps of the funnel.
 * @param options - Locales of the project; languages and domains of the first
 *   step to keep visits from, all by default; and the language, country or attribute the steps
 *   are limited to, while the breakdowns cover every visit kept.
 */
export const createFunnelAccumulator = (
  steps: FunnelStep[],
  {
    locales = [],
    entryLocales = [],
    entryDomains = [],
    segment,
  }: {
    locales?: string[];
    entryLocales?: string[];
    entryDomains?: string[];
    segment?: FunnelSegment;
  } = {}
) => {
  // `/fr/pricing` typed in a step means the page in every language
  const normalizedSteps = steps.map((step) => ({
    ...step,
    targets: step.targets.map((target) =>
      target.type === 'page'
        ? { ...target, value: normalizePagePath(target.value, locales) }
        : target
    ),
  }));
  const visitCounts = steps.map(() => 0);
  const durations = steps.map((): number[] => []);
  const exits = steps.map(
    () => new Map<string, { target: FunnelTarget | null; visits: number }>()
  );
  const byLocale = new Map<string, number[]>();
  const byCountry = new Map<string, number[]>();
  const byAttribute = new Map<string, Map<string, number[]>>();

  const countInBreakdown = (
    breakdown: Map<string, number[]>,
    key: string,
    reachedCount: number
  ) => {
    const visits = breakdown.get(key) ?? steps.map(() => 0);

    for (let index = 0; index < reachedCount; index += 1) {
      visits[index] = (visits[index] ?? 0) + 1;
    }
    breakdown.set(key, visits);
  };

  const addVisit = ({
    country,
    session = {},
    steps: journeySteps,
  }: FunnelVisit): void => {
    const positions = findReachedPositions(journeySteps, normalizedSteps);
    const entry = journeySteps[positions[0] ?? -1];

    if (!entry) return;

    const locale = entry.locale ?? '';

    if (entryLocales.length > 0 && !entryLocales.includes(locale)) return;
    if (entryDomains.length > 0 && !entryDomains.includes(entry.domain ?? '')) {
      return;
    }

    countInBreakdown(byLocale, locale, positions.length);
    countInBreakdown(byCountry, country, positions.length);

    for (const [name, value] of Object.entries(session)) {
      const breakdown = byAttribute.get(name) ?? new Map<string, number[]>();

      countInBreakdown(breakdown, value, positions.length);
      byAttribute.set(name, breakdown);
    }

    if (segment) {
      const visitKeys: Record<FunnelSegment['dimension'], string | undefined> =
        {
          locale,
          country,
          attribute: session[segment.name ?? ''],
        };

      if (visitKeys[segment.dimension] !== segment.key) return;
    }

    positions.forEach((position, index) => {
      visitCounts[index] = (visitCounts[index] ?? 0) + 1;

      const reachedAt = journeySteps[position]?.at;
      const previousAt = journeySteps[positions[index - 1] ?? -1]?.at;

      if (reachedAt && previousAt) {
        durations[index]?.push(
          (reachedAt.getTime() - previousAt.getTime()) / 1000
        );
      }
    });

    if (positions.length === steps.length) return;

    const next = journeySteps[(positions.at(-1) ?? 0) + 1];
    const exitKey = next ? `${next.type}:${next.value}` : '';
    const stepExits = exits[positions.length - 1];
    const exit = stepExits?.get(exitKey);

    if (exit) {
      exit.visits += 1;
    } else {
      stepExits?.set(exitKey, {
        target: next ? { type: next.type, value: next.value } : null,
        visits: 1,
      });
    }
  };

  const getSteps = (): FunnelStepResult[] =>
    steps.map(({ id }, index) => ({
      id,
      visits: visitCounts[index] ?? 0,
      medianSeconds: getMedian(durations[index] ?? []),
      exits: [...(exits[index]?.values() ?? [])]
        .sort((first, second) => second.visits - first.visits)
        .slice(0, MAX_EXITS_PER_STEP),
    }));

  return {
    addVisit,
    getResult: () => ({
      steps: getSteps(),
      byLocale: toBreakdownRows(byLocale),
      byCountry: toBreakdownRows(byCountry),
      byAttribute: [...byAttribute].map(([name, breakdown]) => ({
        name,
        rows: toBreakdownRows(breakdown),
      })),
    }),
  };
};
