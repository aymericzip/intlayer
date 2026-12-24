import { type RefObject, useEffect, useRef } from 'react';
import {
  type AxisState,
  applyElasticity,
  type DragBounds,
  getSlideVelocity,
  isAtRest,
  stepRelease,
} from './dragPhysics';
import { isReducedMotionPreferred } from './useReducedMotion';

type UseDragOptions = {
  /** Listens to the pointer. Nothing is measured before a drag starts. */
  isEnabled: boolean;
  /** Element which holds the dragged one. */
  boundsRef: RefObject<HTMLElement | null>;
};

type Axis = 'x' | 'y';

const AXES: readonly Axis[] = ['x', 'y'];

/** Movement before a press becomes a drag, in pixels. */
const DRAG_THRESHOLD = 3;

/** Movement used to compute the velocity of the release, in milliseconds. */
const VELOCITY_WINDOW = 100;

/** Longest step of the simulation, in seconds: longer ones are unstable. */
const MAX_STEP = 1 / 60;

/**
 * Drags an element with the pointer inside another one. Released, it slides to
 * a stop. It writes the `translate` property, and `data-dragging` while held.
 *
 * @returns The ref of the dragged element.
 */
export const useDrag = <TElement extends HTMLElement>({
  isEnabled,
  boundsRef,
}: UseDragOptions): RefObject<TElement | null> => {
  const elementRef = useRef<TElement>(null);

  useEffect(() => {
    const element = elementRef.current;
    if (!isEnabled || !element) return;

    const listeners = new AbortController();
    const states: Record<Axis, AxisState> = {
      x: { position: 0, velocity: 0 },
      y: { position: 0, velocity: 0 },
    };
    let bounds: Record<Axis, DragBounds> | undefined;
    let start:
      | { x: number; y: number; offset: Record<Axis, number> }
      | undefined;
    let samples: { x: number; y: number; time: number }[] = [];
    let frameRequestId = 0;

    const write = () => {
      element.style.translate = `${states.x.position}px ${states.y.position}px`;
    };

    const measureBounds = (): Record<Axis, DragBounds> | undefined => {
      const outer = boundsRef.current?.getBoundingClientRect();
      if (!outer) return undefined;
      const inner = element.getBoundingClientRect();

      return {
        x: {
          minimum: states.x.position + outer.left - inner.left,
          maximum: states.x.position + outer.right - inner.right,
        },
        y: {
          minimum: states.y.position + outer.top - inner.top,
          maximum: states.y.position + outer.bottom - inner.bottom,
        },
      };
    };

    const release = (lastTime: number) => {
      frameRequestId = requestAnimationFrame((time) => {
        if (!bounds) return;
        let remaining = Math.min(0.1, Math.max(0, time - lastTime) / 1000);

        while (remaining > 0) {
          const elapsed = Math.min(MAX_STEP, remaining);
          for (const axis of AXES) {
            states[axis] = stepRelease(states[axis], bounds[axis], elapsed);
          }
          remaining -= elapsed;
        }
        write();

        if (!isAtRest(states.x, bounds.x) || !isAtRest(states.y, bounds.y)) {
          release(time);
        }
      });
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (event.button !== 0 || !event.isPrimary) return;

      cancelAnimationFrame(frameRequestId);
      element.setPointerCapture(event.pointerId);
      bounds = measureBounds();
      start = {
        x: event.clientX,
        y: event.clientY,
        offset: { x: states.x.position, y: states.y.position },
      };
      samples = [];
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (!start || !bounds) return;
      const movement = {
        x: event.clientX - start.x,
        y: event.clientY - start.y,
      };

      if (element.dataset.dragging === undefined) {
        if (Math.hypot(movement.x, movement.y) < DRAG_THRESHOLD) return;
        element.dataset.dragging = '';
      }

      const time = event.timeStamp;
      samples = samples.filter(
        (sample) => time - sample.time < VELOCITY_WINDOW
      );
      samples.push({ x: event.clientX, y: event.clientY, time });

      for (const axis of AXES) {
        states[axis] = {
          position: applyElasticity(
            start.offset[axis] + movement[axis],
            bounds[axis]
          ),
          velocity: 0,
        };
      }
      write();
    };

    const handlePointerEnd = (event: PointerEvent) => {
      if (!start) return;
      start = undefined;
      delete element.dataset.dragging;

      const [first] = samples.filter(
        ({ time }) => event.timeStamp - time < VELOCITY_WINDOW
      );
      const seconds = first ? (event.timeStamp - first.time) / 1000 : 0;

      if (first && seconds > 0 && !isReducedMotionPreferred()) {
        states.x.velocity = getSlideVelocity(
          (event.clientX - first.x) / seconds
        );
        states.y.velocity = getSlideVelocity(
          (event.clientY - first.y) / seconds
        );
      }
      release(performance.now());
    };

    const { signal } = listeners;
    element.addEventListener('pointerdown', handlePointerDown, { signal });
    element.addEventListener('pointermove', handlePointerMove, { signal });
    element.addEventListener('pointerup', handlePointerEnd, { signal });
    element.addEventListener('pointercancel', handlePointerEnd, { signal });

    return () => {
      listeners.abort();
      cancelAnimationFrame(frameRequestId);
    };
  }, [isEnabled, boundsRef]);

  return elementRef;
};
