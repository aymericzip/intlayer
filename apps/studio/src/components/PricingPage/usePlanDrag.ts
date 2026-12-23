import {
  type DragEvent,
  type MouseEvent,
  type PointerEvent,
  type RefObject,
  useRef,
} from 'react';
import { getDragStep } from './pricingCarousel.utils';

/** Distance from which a press becomes a drag instead of a click, in pixels. */
const DRAG_THRESHOLD = 6;

/** Share of the pointer movement followed when there is no card to reveal. */
const EDGE_RESISTANCE = 0.25;

type Drag = {
  pointerId: number;
  startX: number;
  /** 1 when the next plan is on the right, -1 when it is on the left. */
  direction: 1 | -1;
  isMoving: boolean;
};

type UsePlanDragOptions = {
  /** Element holding the cards. */
  trackRef: RefObject<HTMLDivElement | null>;
  hasPrevious: boolean;
  hasNext: boolean;
  /** Moves by a number of plans, negative for the previous ones. */
  onMove: (step: number) => void;
};

/**
 * Drags the cards with the mouse, a finger or a pen. The cards follow the
 * pointer through the `--drag-offset` variable of the track, without rendering.
 */
export const usePlanDrag = ({
  trackRef,
  hasPrevious,
  hasNext,
  onMove,
}: UsePlanDragOptions) => {
  const drag = useRef<Drag | null>(null);
  /** Whether the click that follows the release belongs to a drag. */
  const isClickIgnored = useRef(false);

  const stopDrag = () => {
    drag.current = null;
    trackRef.current?.style.removeProperty('--drag-offset');
    trackRef.current?.removeAttribute('data-dragging');
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    isClickIgnored.current = false;
    if (!event.isPrimary || event.button !== 0) return;

    const isRtl = getComputedStyle(event.currentTarget).direction === 'rtl';
    drag.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      direction: isRtl ? -1 : 1,
      isMoving: false,
    };
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const current = drag.current;
    if (!current || current.pointerId !== event.pointerId) return;

    const distance = event.clientX - current.startX;

    if (!current.isMoving) {
      if (Math.abs(distance) < DRAG_THRESHOLD) return;
      current.isMoving = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      event.currentTarget.setAttribute('data-dragging', '');
    }

    const isTowardNext = distance * current.direction < 0;
    const hasCard = isTowardNext ? hasNext : hasPrevious;
    event.currentTarget.style.setProperty(
      '--drag-offset',
      `${distance * (hasCard ? 1 : EDGE_RESISTANCE)}px`
    );
  };

  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const current = drag.current;
    if (!current || current.pointerId !== event.pointerId) return;

    stopDrag();
    if (!current.isMoving) return;

    isClickIgnored.current = true;
    const cardWidth =
      event.currentTarget.querySelector('article')?.offsetWidth ?? 0;
    const distance = (event.clientX - current.startX) * current.direction;
    onMove(getDragStep(distance, cardWidth));
  };

  const onClickCapture = (event: MouseEvent) => {
    if (!isClickIgnored.current) return;

    isClickIgnored.current = false;
    event.preventDefault();
    event.stopPropagation();
  };

  /** The browser would drag the links instead of the cards. */
  const onDragStart = (event: DragEvent) => event.preventDefault();

  return {
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onPointerCancel: stopDrag,
    onClickCapture,
    onDragStart,
  };
};
