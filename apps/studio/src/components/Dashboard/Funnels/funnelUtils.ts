import {
  FUNNEL_MAX_STEPS,
  FUNNEL_MAX_TARGETS_PER_STEP,
  type FunnelBreakdownRow,
  type FunnelStep,
  type FunnelTarget,
} from '@intlayer/backend-contract/analytics';
import { number } from 'intlayer/format';

/** What is being dragged: a page or signal of the list, or a step. */
export type DraggedItem =
  | { kind: 'target'; target: FunnelTarget }
  | { kind: 'step'; stepId: string };

/** Where it lands: a new position, or the choices of an existing step. */
export type DropPlace =
  | { kind: 'insert'; index: number }
  | { kind: 'merge'; stepId: string };

/** Vertical bounds of a step on screen, from top to bottom. */
export type StepBounds = { stepId: string; top: number; bottom: number };

/** Share of a step, at each end, where a drop inserts a step next to it. */
const INSERT_EDGE_RATIO = 0.25;

/** Visits a row needs on a step before its rate is judged. */
const MIN_VISITS_TO_COMPARE = 30;

/** 95% confidence that a rate is lower than the others. */
const SIGNIFICANT_Z_SCORE = -1.96;

/** Id of a new step. `crypto.randomUUID` is missing outside of HTTPS. */
const createStepId = (): string =>
  `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;

const isSameTarget = (first: FunnelTarget, second: FunnelTarget): boolean =>
  first.type === second.type && first.value === second.value;

/** Copy of the steps with one more at a position. */
const insertAt = (
  steps: FunnelStep[],
  index: number,
  step: FunnelStep
): FunnelStep[] => [...steps.slice(0, index), step, ...steps.slice(index)];

/**
 * Place a dragged item lands on from the height of the pointer.
 *
 * @param item - Dragged item. Only a page or signal can join a step.
 * @param bounds - Steps on screen, in order.
 * @param pointerY - Height of the pointer.
 */
export const getDropPlace = (
  item: DraggedItem,
  bounds: StepBounds[],
  pointerY: number
): DropPlace => {
  const edgeRatio = item.kind === 'target' ? INSERT_EDGE_RATIO : 0.5;

  for (const [index, { stepId, top, bottom }] of bounds.entries()) {
    const edge = (bottom - top) * edgeRatio;

    if (pointerY < top + edge) return { kind: 'insert', index };
    if (pointerY < bottom - edge) return { kind: 'merge', stepId };
    if (pointerY < bottom) return { kind: 'insert', index: index + 1 };
  }

  return { kind: 'insert', index: bounds.length };
};

/**
 * Steps after a drop. Returns the same array when the drop changes nothing:
 * funnel or step already full, choice already in the step, step left in place.
 *
 * @param steps - Steps before the drop.
 * @param item - Dropped item.
 * @param place - Where it lands.
 */
export const applyDrop = (
  steps: FunnelStep[],
  item: DraggedItem,
  place: DropPlace
): FunnelStep[] => {
  if (item.kind === 'target' && place.kind === 'merge') {
    const step = steps.find(({ id }) => id === place.stepId);

    if (
      !step ||
      step.targets.length >= FUNNEL_MAX_TARGETS_PER_STEP ||
      step.targets.some((target) => isSameTarget(target, item.target))
    ) {
      return steps;
    }

    return steps.map((current) =>
      current === step
        ? { ...step, targets: [...step.targets, item.target] }
        : current
    );
  }

  if (place.kind !== 'insert') return steps;

  if (item.kind === 'target') {
    if (steps.length >= FUNNEL_MAX_STEPS) return steps;

    return insertAt(steps, place.index, {
      id: createStepId(),
      targets: [item.target],
    });
  }

  const from = steps.findIndex(({ id }) => id === item.stepId);
  const step = steps[from];
  // The step leaves its place first, which shifts the ones after it
  const to = place.index > from ? place.index - 1 : place.index;

  if (!step || to === from) return steps;

  return insertAt(
    steps.filter((current) => current !== step),
    to,
    step
  );
};

/**
 * Removes a page or signal from a step, and the step with its last one.
 *
 * @param steps - Steps of the funnel.
 * @param stepId - Step to change.
 * @param target - Page or signal to remove.
 */
export const removeTarget = (
  steps: FunnelStep[],
  stepId: string,
  target: FunnelTarget
): FunnelStep[] =>
  steps
    .map((step) =>
      step.id === stepId
        ? {
            ...step,
            targets: step.targets.filter(
              (current) => !isSameTarget(current, target)
            ),
          }
        : step
    )
    .filter(({ targets }) => targets.length > 0);

/**
 * Page typed by the user, as a step target: `blog/*` becomes `/blog/*`.
 *
 * @param text - Searched text.
 * @returns The page, or `null` when the text is not a path.
 */
export const parseTypedPage = (text: string): FunnelTarget | null => {
  const path = text.trim();

  if (!path || /\s/.test(path) || !/[/*]/.test(path)) return null;

  return {
    type: 'page',
    value: path.startsWith('/') || path.startsWith('*') ? path : `/${path}`,
  };
};

/** Ratio of two counts, `null` without any visit to divide by. */
export const getRate = (part: number, total: number): number | null =>
  total > 0 ? part / total : null;

/**
 * Steps where a language or country loses clearly more visits than the others
 * put together (two-proportion test, 95% confidence).
 *
 * @param row - Language or country.
 * @param rows - Every row of the breakdown.
 * @returns Positions of the weak steps.
 */
export const findWeakSteps = (
  row: FunnelBreakdownRow,
  rows: FunnelBreakdownRow[]
): number[] => {
  const otherRows = rows.filter((other) => other !== row);
  const countOthers = (index: number): number =>
    otherRows.reduce((total, { visits }) => total + (visits[index] ?? 0), 0);

  return row.visits.flatMap((reached, index) => {
    if (index === 0) return [];

    const entered = row.visits[index - 1] ?? 0;
    const othersEntered = countOthers(index - 1);

    if (
      entered < MIN_VISITS_TO_COMPARE ||
      othersEntered < MIN_VISITS_TO_COMPARE
    ) {
      return [];
    }

    const othersReached = countOthers(index);
    const pooledRate = (reached + othersReached) / (entered + othersEntered);
    const standardError = Math.sqrt(
      pooledRate * (1 - pooledRate) * (1 / entered + 1 / othersEntered)
    );
    const difference = reached / entered - othersReached / othersEntered;

    return standardError > 0 && difference / standardError < SIGNIFICANT_Z_SCORE
      ? [index]
      : [];
  });
};

/** Units of a duration, longest first, with their length in seconds. */
const DURATION_UNITS = [
  ['day', 86_400],
  ['hour', 3_600],
  ['minute', 60],
] as const;

/**
 * Duration in its largest unit, ex: `3 min`.
 *
 * @param seconds - Duration.
 * @param locale - Display language.
 */
export const formatDuration = (seconds: number, locale: string): string => {
  const [unit, length] = DURATION_UNITS.find(
    ([, unitLength]) => seconds >= unitLength
  ) ?? ['second', 1];

  return number(seconds / length, {
    locale,
    style: 'unit',
    unit,
    maximumFractionDigits: 0,
  });
};

/** Size of one step in the funnel graph, in SVG units. */
export const FLOW_COLUMN_WIDTH = 100;
export const FLOW_HEIGHT = 100;

/** Height kept for a step without visits, so that the graph stays readable. */
const MIN_BAND_HEIGHT = 1;

/** Part of a column kept straight before it narrows to the next step. */
const STRAIGHT_RATIO = 0.4;

/**
 * Vertical limits of a step in the graph, centered.
 *
 * @param share - Share of the visits that reached the step, from 0 to 1.
 */
export const getFlowBand = (share: number): { top: number; bottom: number } => {
  const height = Math.max(share * FLOW_HEIGHT, MIN_BAND_HEIGHT);

  return {
    top: (FLOW_HEIGHT - height) / 2,
    bottom: (FLOW_HEIGHT + height) / 2,
  };
};

/**
 * SVG path of the funnel, from the first step to the last.
 *
 * @param shares - Share of the visits that reached each step, from 0 to 1.
 */
export const buildFlowPath = (shares: number[]): string => {
  if (shares.length === 0) return '';

  const bands = shares.map(getFlowBand);
  const curves = bands.slice(1).map((band, index) => {
    const previous = bands[index] ?? band;
    const end = (index + 1) * FLOW_COLUMN_WIDTH;
    const start = end - FLOW_COLUMN_WIDTH * (1 - STRAIGHT_RATIO);
    const middle = (start + end) / 2;

    return {
      top: `H${start} C${middle} ${previous.top} ${middle} ${band.top} ${end} ${band.top}`,
      bottom: `H${end} C${middle} ${band.bottom} ${middle} ${previous.bottom} ${start} ${previous.bottom}`,
    };
  });

  return [
    `M0 ${bands[0]?.top}`,
    ...curves.map(({ top }) => top),
    `H${shares.length * FLOW_COLUMN_WIDTH} V${bands.at(-1)?.bottom}`,
    ...curves.map(({ bottom }) => bottom).reverse(),
    'H0 Z',
  ].join(' ');
};

/**
 * Step after which the most visits are lost.
 *
 * @param visits - Visits of each step.
 * @returns Its position, or `null` when there is nothing to compare.
 */
export const findBiggestLoss = (visits: number[]): number | null => {
  const losses = visits
    .slice(1)
    .map((reached, index) => (visits[index] ?? 0) - reached);
  const biggestLoss = Math.max(0, ...losses);

  return losses.length > 1 && biggestLoss > 0
    ? losses.indexOf(biggestLoss)
    : null;
};
