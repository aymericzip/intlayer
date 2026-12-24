/** Control points of a CSS `cubic-bezier()`. */
export type BezierPoints = readonly [
  startX: number,
  startY: number,
  endX: number,
  endY: number,
];

export type Easing = 'linear' | 'easeOut' | 'easeInOut' | BezierPoints;

const NAMED_EASINGS = {
  linear: [0, 0, 1, 1],
  easeOut: [0, 0, 0.58, 1],
  easeInOut: [0.42, 0, 0.58, 1],
} as const satisfies Record<string, BezierPoints>;

const getBezierPoints = (easing: Easing): BezierPoints =>
  typeof easing === 'string' ? NAMED_EASINGS[easing] : easing;

/** Coordinate of the curve at `time`, for one axis of its control points. */
const getBezierCoordinate = (
  time: number,
  start: number,
  end: number
): number =>
  time * (3 * (1 - time) * ((1 - time) * start + time * end) + time * time);

const BISECTION_COUNT = 30;

/** Eased progress at `progress`, both from 0 to 1. */
export const ease = (progress: number, easing: Easing): number => {
  const [startX, startY, endX, endY] = getBezierPoints(easing);

  if (progress <= 0 || progress >= 1) return progress <= 0 ? 0 : 1;
  if (startX === startY && endX === endY) return progress;

  let lowerTime = 0;
  let upperTime = 1;

  for (let index = 0; index < BISECTION_COUNT; index += 1) {
    const time = (lowerTime + upperTime) / 2;

    if (getBezierCoordinate(time, startX, endX) > progress) upperTime = time;
    else lowerTime = time;
  }

  return getBezierCoordinate((lowerTime + upperTime) / 2, startY, endY);
};

/** CSS value of an easing. */
export const toCSSEasing = (easing: Easing): string =>
  `cubic-bezier(${getBezierPoints(easing).join(', ')})`;

type SpringOptions = { stiffness: number; damping: number };

/** Distance to the target under which a spring is at rest. */
const SPRING_REST = 0.005;
const SPRING_STEP = 1 / 120;
const SPRING_MAX_DURATION = 3;

/** Timing of a CSS animation moving like a spring of mass 1. */
export const getSpringTiming = ({
  stiffness,
  damping,
}: SpringOptions): { duration: number; easing: string } => {
  const positions = [0];
  let position = 0;
  let velocity = 0;
  let restTime = 0;

  for (let time = 0; time < SPRING_MAX_DURATION; time += SPRING_STEP) {
    velocity += (stiffness * (1 - position) - damping * velocity) * SPRING_STEP;
    position += velocity * SPRING_STEP;
    positions.push(Number(position.toFixed(4)));

    restTime = Math.abs(1 - position) < SPRING_REST ? restTime + 1 : 0;
    if (restTime > 6) break;
  }

  positions[positions.length - 1] = 1;

  return {
    duration: (positions.length - 1) * SPRING_STEP,
    easing: `linear(${positions.join(', ')})`,
  };
};
