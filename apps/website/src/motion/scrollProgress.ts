import { clamp } from './interpolate';

type Edge = 'start' | 'center' | 'end' | `${number}%`;

/** Point of the target meeting a point of the screen: `start 80%`. */
export type ScrollOffset = `${Edge} ${Edge}`;

export type ScrollMeasures = {
  scrollTop: number;
  /** Position of the target in the page. */
  targetTop: number;
  targetHeight: number;
  viewportHeight: number;
};

const NAMED_EDGES: Record<string, number> = { start: 0, center: 0.5, end: 1 };

const getEdgeRatio = (edge: string): number =>
  NAMED_EDGES[edge] ?? Number.parseFloat(edge) / 100;

/** Progress of the scroll between two offsets, from 0 to 1. */
export const getScrollProgress = (
  { scrollTop, targetTop, targetHeight, viewportHeight }: ScrollMeasures,
  offset: readonly [start: ScrollOffset, end: ScrollOffset]
): number => {
  const [start, end] = offset.map((edges) => {
    const [targetEdge, viewportEdge] = edges.split(' ').map(getEdgeRatio);

    return (
      targetTop + targetHeight * targetEdge - viewportHeight * viewportEdge
    );
  });

  if (start === end) return Number(scrollTop >= end);

  return clamp(0, 1, (scrollTop - start) / (end - start));
};
