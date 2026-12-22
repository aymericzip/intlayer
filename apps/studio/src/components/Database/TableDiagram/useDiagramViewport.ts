import {
  type KeyboardEvent,
  type PointerEvent,
  type RefObject,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import {
  type DiagramBounds,
  type DiagramViewport,
  getFitViewport,
} from './diagramLayout';

/** Smallest zoom: a large schema still fits in the canvas. */
export const MIN_DIAGRAM_SCALE = 0.2;
/** Largest zoom. */
export const MAX_DIAGRAM_SCALE = 2;
/** Zoom factor of one button or key press. */
const STEP_ZOOM_FACTOR = 1.25;
/** Pan distance of one arrow key press, in screen pixels. */
const KEY_PAN_STEP = 48;
/** Largest wheel delta applied at once, so a mouse notch does not jump. */
const MAX_WHEEL_ZOOM_DELTA = 50;
/** Pixels of one wheel line (`deltaMode` 1, Firefox mouse wheels). */
const WHEEL_LINE_HEIGHT = 16;
/** Pointer travel after which a press on the background pans. */
const PAN_THRESHOLD = 3;

/**
 * Zooms the viewport while keeping the screen point (`anchorX`, `anchorY`)
 * over the same canvas point.
 *
 * @param viewport - Current pan and zoom.
 * @param factor - Zoom multiplier.
 * @param anchorX - Point to keep, relative to the viewport.
 * @param anchorY - Point to keep, relative to the viewport.
 */
export const zoomDiagramViewport = (
  viewport: DiagramViewport,
  factor: number,
  anchorX: number,
  anchorY: number
): DiagramViewport => {
  const scale = Math.min(
    MAX_DIAGRAM_SCALE,
    Math.max(MIN_DIAGRAM_SCALE, viewport.scale * factor)
  );
  const appliedFactor = scale / viewport.scale;

  return {
    scale,
    x: anchorX - (anchorX - viewport.x) * appliedFactor,
    y: anchorY - (anchorY - viewport.y) * appliedFactor,
  };
};

/** Press on the background, until it turns into a pan or is released. */
type PanState = {
  pointerId: number;
  startClientX: number;
  startClientY: number;
  startViewport: DiagramViewport;
  isPanning: boolean;
};

/**
 * Pan and zoom of the diagram canvas:
 * - wheel or trackpad scroll pans, ctrl / cmd + wheel and pinch zoom;
 * - a drag on the background pans (nodes stop their own presses);
 * - arrow keys pan and `+` / `-` / `0` zoom when the canvas has the focus.
 *
 * @param viewportRef - Element receiving the wheel and pointer events.
 */
export const useDiagramViewport = (
  viewportRef: RefObject<HTMLElement | null>
) => {
  const [viewport, setViewport] = useState<DiagramViewport>({
    x: 0,
    y: 0,
    scale: 1,
  });
  const viewportStateRef = useRef(viewport);
  const panStateRef = useRef<PanState | null>(null);

  // Latest viewport for the handlers, which keep a stable identity
  useLayoutEffect(() => {
    viewportStateRef.current = viewport;
  });

  /** Zoom of the latest render, for drags computed outside React state. */
  const getScale = useCallback(() => viewportStateRef.current.scale, []);

  // React registers `onWheel` as passive: the page would scroll as well
  useEffect(() => {
    const element = viewportRef.current;

    if (!element) return;

    const handleWheel = (event: WheelEvent) => {
      event.preventDefault();

      const lineFactor = event.deltaMode === 1 ? WHEEL_LINE_HEIGHT : 1;
      const deltaX = event.deltaX * lineFactor;
      const deltaY = event.deltaY * lineFactor;

      if (event.ctrlKey || event.metaKey) {
        const bounds = element.getBoundingClientRect();
        const clampedDelta = Math.max(
          -MAX_WHEEL_ZOOM_DELTA,
          Math.min(MAX_WHEEL_ZOOM_DELTA, deltaY)
        );

        setViewport((current) =>
          zoomDiagramViewport(
            current,
            Math.exp(-clampedDelta * 0.01),
            event.clientX - bounds.left,
            event.clientY - bounds.top
          )
        );

        return;
      }

      // A mouse wheel with shift scrolls horizontally
      const isHorizontal = event.shiftKey && deltaX === 0;

      setViewport((current) => ({
        ...current,
        x: current.x - (isHorizontal ? deltaY : deltaX),
        y: current.y - (isHorizontal ? 0 : deltaY),
      }));
    };

    element.addEventListener('wheel', handleWheel, { passive: false });

    return () => element.removeEventListener('wheel', handleWheel);
  }, [viewportRef]);

  /** Size of the canvas on screen. */
  const getSize = useCallback(() => {
    const bounds = viewportRef.current?.getBoundingClientRect();

    return { width: bounds?.width ?? 0, height: bounds?.height ?? 0 };
  }, [viewportRef]);

  /** Zooms around the center of the canvas. */
  const zoomBy = useCallback(
    (factor: number) => {
      const { width, height } = getSize();

      setViewport((current) =>
        zoomDiagramViewport(current, factor, width / 2, height / 2)
      );
    },
    [getSize]
  );

  /** Shows every node, centered. */
  const fitView = useCallback(
    (bounds: DiagramBounds | null) => {
      const { width, height } = getSize();

      if (!bounds || width === 0 || height === 0) return;

      setViewport(getFitViewport(bounds, width, height, MIN_DIAGRAM_SCALE));
    },
    [getSize]
  );

  const handlePointerDown = (event: PointerEvent<HTMLElement>) => {
    // Main or middle button; nodes and controls stop their own presses
    if (event.button !== 0 && event.button !== 1) return;

    panStateRef.current = {
      pointerId: event.pointerId,
      startClientX: event.clientX,
      startClientY: event.clientY,
      startViewport: viewportStateRef.current,
      isPanning: false,
    };
  };

  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    const panState = panStateRef.current;

    if (!panState || panState.pointerId !== event.pointerId) return;

    const deltaX = event.clientX - panState.startClientX;
    const deltaY = event.clientY - panState.startClientY;

    if (!panState.isPanning) {
      if (Math.hypot(deltaX, deltaY) < PAN_THRESHOLD) return;

      // Captured once it is a pan only: capturing on press would retarget
      // the click of a plain press
      panState.isPanning = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }

    setViewport({
      ...panState.startViewport,
      x: panState.startViewport.x + deltaX,
      y: panState.startViewport.y + deltaY,
    });
  };

  const handlePointerUp = (event: PointerEvent<HTMLElement>) => {
    if (panStateRef.current?.pointerId !== event.pointerId) return;

    panStateRef.current = null;
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    // Keys pressed on a node or a control are theirs
    if (event.target !== event.currentTarget) return;

    const panByKey: Record<string, [number, number]> = {
      ArrowLeft: [KEY_PAN_STEP, 0],
      ArrowRight: [-KEY_PAN_STEP, 0],
      ArrowUp: [0, KEY_PAN_STEP],
      ArrowDown: [0, -KEY_PAN_STEP],
    };
    const pan = panByKey[event.key];

    if (pan) {
      event.preventDefault();
      setViewport((current) => ({
        ...current,
        x: current.x + pan[0],
        y: current.y + pan[1],
      }));
    } else if (event.key === '+' || event.key === '=') {
      event.preventDefault();
      zoomBy(STEP_ZOOM_FACTOR);
    } else if (event.key === '-') {
      event.preventDefault();
      zoomBy(1 / STEP_ZOOM_FACTOR);
    } else if (event.key === '0') {
      event.preventDefault();
      zoomBy(1 / viewportStateRef.current.scale);
    }
  };

  return {
    viewport,
    getScale,
    zoomIn: () => zoomBy(STEP_ZOOM_FACTOR),
    zoomOut: () => zoomBy(1 / STEP_ZOOM_FACTOR),
    /** Back to 100 %, around the center. */
    resetZoom: () => zoomBy(1 / viewportStateRef.current.scale),
    fitView,
    viewportHandlers: {
      onPointerDown: handlePointerDown,
      onPointerMove: handlePointerMove,
      onPointerUp: handlePointerUp,
      onPointerCancel: handlePointerUp,
      onKeyDown: handleKeyDown,
    },
  };
};
