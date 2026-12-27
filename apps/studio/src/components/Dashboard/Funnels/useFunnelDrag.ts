import type { FunnelStep } from '@intlayer/backend-contract/analytics';
import { type DragEvent, useRef, useState } from 'react';
import {
  applyDrop,
  type DraggedItem,
  type DropPlace,
  getDropPlace,
} from './funnelUtils';

/** Marks the steps measured while dragging over the funnel. */
export const FUNNEL_STEP_ATTRIBUTE = 'data-funnel-step';

/** Props of an element the user drags. */
export type FunnelDragProps = {
  draggable: true;
  onDragStart: (event: DragEvent<HTMLElement>) => void;
  onDragEnd: () => void;
};

/**
 * Drag and drop of the funnel editor: pages and signals from the list, and
 * steps inside the funnel, onto one drop area.
 *
 * @param steps - Steps of the funnel.
 * @param onChange - Called with the steps after a drop.
 */
export const useFunnelDrag = (
  steps: FunnelStep[],
  onChange: (steps: FunnelStep[]) => void
) => {
  const draggedItemRef = useRef<DraggedItem | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dropPlace, setDropPlace] = useState<DropPlace | null>(null);

  const reset = () => {
    draggedItemRef.current = null;
    setIsDragging(false);
    setDropPlace(null);
  };

  const readDropPlace = (event: DragEvent<HTMLElement>): DropPlace | null => {
    const item = draggedItemRef.current;

    if (!item) return null;

    const elements = event.currentTarget.querySelectorAll(
      `[${FUNNEL_STEP_ATTRIBUTE}]`
    );
    const bounds = [...elements].map((element) => {
      const { top, bottom } = element.getBoundingClientRect();
      return {
        stepId: element.getAttribute(FUNNEL_STEP_ATTRIBUTE) ?? '',
        top,
        bottom,
      };
    });

    return getDropPlace(item, bounds, event.clientY);
  };

  const getDragProps = (item: DraggedItem): FunnelDragProps => ({
    draggable: true,
    onDragStart: (event) => {
      draggedItemRef.current = item;
      event.dataTransfer.effectAllowed = 'copyMove';
      event.dataTransfer.setData(
        'text/plain',
        item.kind === 'step' ? item.stepId : item.target.value
      );
      // Rendering right away cancels the drag in Chromium
      requestAnimationFrame(() => {
        if (draggedItemRef.current) setIsDragging(true);
      });
    },
    onDragEnd: reset,
  });

  const dropAreaProps = {
    onDragOver: (event: DragEvent<HTMLElement>) => {
      const place = readDropPlace(event);

      if (!place) return;

      event.preventDefault();
      // Fired many times a second: only a new place renders
      setDropPlace((current) =>
        JSON.stringify(current) === JSON.stringify(place) ? current : place
      );
    },
    onDragLeave: (event: DragEvent<HTMLElement>) => {
      const nextTarget = event.relatedTarget;

      if (
        nextTarget instanceof Node &&
        event.currentTarget.contains(nextTarget)
      ) {
        return;
      }
      setDropPlace(null);
    },
    onDrop: (event: DragEvent<HTMLElement>) => {
      const item = draggedItemRef.current;
      const place = readDropPlace(event);

      if (!item || !place) return;

      event.preventDefault();
      reset();

      const nextSteps = applyDrop(steps, item, place);

      if (nextSteps !== steps) onChange(nextSteps);
    },
  };

  return { isDragging, dropPlace, getDragProps, dropAreaProps };
};
