export type DragBounds = { minimum: number; maximum: number };

/** Position and velocity of a dragged element along an axis, in pixels. */
export type AxisState = { position: number; velocity: number };

/** Part of the pointer movement followed past the bounds. */
const ELASTICITY = 0.1;

/** Slide after the release: share of the velocity kept, in seconds. */
const SLIDE_POWER = 0.2;
const SLIDE_TIME_CONSTANT = 0.1;

/** Spring bringing the element back inside its bounds. */
const BOUNCE = { stiffness: 300, damping: 50 } as const;

const REST_DISTANCE = 0.5;
const REST_VELOCITY = 5;

/** Slows the pointer down once it leaves the bounds. */
export const applyElasticity = (
  position: number,
  { minimum, maximum }: DragBounds
): number => {
  if (position < minimum) return minimum + (position - minimum) * ELASTICITY;
  if (position > maximum) return maximum + (position - maximum) * ELASTICITY;

  return position;
};

/** Velocity at which the slide starts, from the one of the pointer. */
export const getSlideVelocity = (pointerVelocity: number): number =>
  (pointerVelocity * SLIDE_POWER) / SLIDE_TIME_CONSTANT;

/**
 * Moves a released element: it slides to a stop, or springs back when it is
 * out of its bounds.
 *
 * @param elapsed - Seconds since the last step.
 */
export const stepRelease = (
  { position, velocity }: AxisState,
  { minimum, maximum }: DragBounds,
  elapsed: number
): AxisState => {
  const nearestPosition = Math.min(maximum, Math.max(minimum, position));

  if (nearestPosition === position) {
    const nextVelocity = velocity * Math.exp(-elapsed / SLIDE_TIME_CONSTANT);

    return {
      position: position + (velocity - nextVelocity) * SLIDE_TIME_CONSTANT,
      velocity: nextVelocity,
    };
  }

  const nextVelocity =
    velocity +
    (BOUNCE.stiffness * (nearestPosition - position) -
      BOUNCE.damping * velocity) *
      elapsed;

  return {
    position: position + nextVelocity * elapsed,
    velocity: nextVelocity,
  };
};

/** Whether a released element can stop. */
export const isAtRest = (
  { position, velocity }: AxisState,
  { minimum, maximum }: DragBounds
): boolean =>
  Math.abs(velocity) < REST_VELOCITY &&
  position > minimum - REST_DISTANCE &&
  position < maximum + REST_DISTANCE;
