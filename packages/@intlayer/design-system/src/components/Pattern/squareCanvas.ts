import { getPointerLevel } from './squarePattern.utils';

/** Highest pixel ratio drawn: more is not visible on plain squares. */
const MAX_PIXEL_RATIO = 2;

/** Time constant of a square reacting to the pointer, in ms. */
const RISE_DURATION = 120;

/** Distance to its target under which a square counts as settled. */
const SETTLE_THRESHOLD = 0.005;

/** Longest step of the animation, in ms: avoids jumps after a slow frame. */
const MAX_ELAPSED_TIME = 50;

/** Position of a square in the grid of the canvas. */
export type SquarePlacement = {
  column: number;
  row: number;
  /** Position of its center in reading direction, in [0, 1]. */
  xRatio: number;
  yRatio: number;
  /** Size of the grid, in squares. */
  columnCount: number;
  rowCount: number;
  /** Distance between two squares, in pixels. */
  cellSize: number;
};

/** What a pattern has to know about a square to draw it. */
export type SquareSeed = {
  /** Time constant of the return to rest, in ms. */
  fadeDuration: number;
};

export type SquareAppearance = {
  opacity: number;
  /** Side of the square, in pixels. */
  size: number;
};

type Square<Seed extends SquareSeed> = {
  seed: Seed;
  /** Center of the square, in pixels. */
  centerX: number;
  centerY: number;
  /** Current effect of the pointer, in [0, 1]. */
  pointerLevel: number;
};

export type SquareCanvasOptions<Seed extends SquareSeed> = {
  /** Distance between two squares, in pixels, or how to get it from the width. */
  cellSize: number | ((canvasWidth: number) => number);
  /** Distance at which the pointer stops having an effect, in pixels. */
  radius: number;
  /** Whether the pointer has an effect from outside of the canvas. */
  isReachableFromOutside: boolean;
  /** Describes a square, or `null` to leave its cell empty. */
  createSquare: (placement: SquarePlacement) => Seed | null;
  /** Look of a square. It must stay inside of its cell. */
  getAppearance: (
    seed: Seed,
    pointerLevel: number,
    time: number
  ) => SquareAppearance;
  /** Time between two frames at rest, in ms. Still at rest when omitted. */
  restingFrameInterval?: number;
};

export type SquareCanvas = {
  /** Repaints every square, with the current text color of the canvas. */
  repaint: () => void;
  destroy: () => void;
};

/** Flips the canvas in RTL, so that squares follow the reading direction. */
export const SQUARE_CANVAS_CLASS_NAME =
  'pointer-events-none absolute inset-0 size-full rtl:-scale-x-100';

/**
 * Draws a grid of squares that react to the pointer.
 *
 * Only the squares near the pointer are updated and painted again, and no frame
 * is requested once they are settled or when the canvas is off screen.
 */
export const createSquareCanvas = <Seed extends SquareSeed>(
  canvas: HTMLCanvasElement,
  {
    cellSize: cellSizeOption,
    radius,
    isReachableFromOutside,
    createSquare,
    getAppearance,
    restingFrameInterval,
  }: SquareCanvasOptions<Seed>
): SquareCanvas => {
  const context = canvas.getContext('2d');
  if (!context) return { repaint: () => undefined, destroy: () => undefined };

  const hasReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;
  const isAnimatedAtRest =
    restingFrameInterval !== undefined && !hasReducedMotion;

  let width = 0;
  let height = 0;
  let cellSize = typeof cellSizeOption === 'number' ? cellSizeOption : 1;
  let columnCount = 0;
  let rowCount = 0;
  /** Squares by cell, row after row. */
  let squares: (Square<Seed> | null)[] = [];
  /** Squares that the pointer currently has an effect on. */
  const activeSquares = new Set<Square<Seed>>();

  let pointer: { clientX: number; clientY: number } | null = null;
  let frame = 0;
  let restingTimer: ReturnType<typeof setTimeout> | undefined;
  let previousTime: number | null = null;
  let isOnScreen = true;
  let isColorOutdated = false;
  let lastFullPaintTime = 0;

  const paintSquare = (
    { seed, centerX, centerY, pointerLevel }: Square<Seed>,
    time: number
  ) => {
    const { opacity, size } = getAppearance(seed, pointerLevel, time);
    if (opacity <= 0 || size <= 0) return;

    context.globalAlpha = opacity;
    context.fillRect(centerX - size / 2, centerY - size / 2, size, size);
  };

  const paintAll = (time: number) => {
    lastFullPaintTime = time;
    context.clearRect(0, 0, width, height);
    for (const square of squares) if (square) paintSquare(square, time);
  };

  const updateColor = () => {
    context.fillStyle = getComputedStyle(canvas).color;
  };

  /** Position of the pointer in the canvas, `null` when out of reach. */
  const getLocalPointer = (): { x: number; y: number } | null => {
    if (!pointer) return null;

    const { left, right, top } = canvas.getBoundingClientRect();
    // The canvas is mirrored in RTL: its origin is then on the right.
    const isMirrored = getComputedStyle(canvas).direction === 'rtl';
    const x = isMirrored ? right - pointer.clientX : pointer.clientX - left;
    const y = pointer.clientY - top;
    const reach = isReachableFromOutside ? radius : 0;
    const isInReach =
      x > -reach && x < width + reach && y > -reach && y < height + reach;

    return isInReach ? { x, y } : null;
  };

  const activateSquaresAround = (x: number, y: number) => {
    const firstColumn = Math.max(0, Math.floor((x - radius) / cellSize));
    const lastColumn = Math.min(
      columnCount - 1,
      Math.floor((x + radius) / cellSize)
    );
    const firstRow = Math.max(0, Math.floor((y - radius) / cellSize));
    const lastRow = Math.min(rowCount - 1, Math.floor((y + radius) / cellSize));

    for (let row = firstRow; row <= lastRow; row++) {
      for (let column = firstColumn; column <= lastColumn; column++) {
        const square = squares[row * columnCount + column];
        if (!square) continue;
        if (Math.hypot(square.centerX - x, square.centerY - y) < radius) {
          activeSquares.add(square);
        }
      }
    }
  };

  /**
   * Moves the active squares toward their target.
   *
   * @returns The squares whose look changed.
   */
  const updateActiveSquares = (elapsedTime: number): Square<Seed>[] => {
    const localPointer = getLocalPointer();
    if (localPointer) activateSquaresAround(localPointer.x, localPointer.y);

    const changedSquares: Square<Seed>[] = [];

    for (const square of activeSquares) {
      const target = localPointer
        ? getPointerLevel(
            Math.hypot(
              square.centerX - localPointer.x,
              square.centerY - localPointer.y
            ),
            radius
          )
        : 0;
      const difference = target - square.pointerLevel;

      if (target === 0 && Math.abs(difference) < SETTLE_THRESHOLD) {
        activeSquares.delete(square);
      }
      if (difference === 0) continue;

      if (Math.abs(difference) < SETTLE_THRESHOLD) {
        square.pointerLevel = target;
      } else {
        const duration =
          difference > 0 ? RISE_DURATION : square.seed.fadeDuration;
        square.pointerLevel +=
          difference * (1 - Math.exp(-elapsedTime / duration));
      }
      changedSquares.push(square);
    }
    return changedSquares;
  };

  /** Repaints the cells of some squares, the rest of the canvas is kept. */
  const repaintCells = (changedSquares: Square<Seed>[], time: number) => {
    for (const square of changedSquares) {
      context.clearRect(
        square.centerX - cellSize / 2,
        square.centerY - cellSize / 2,
        cellSize,
        cellSize
      );
      paintSquare(square, time);
    }
  };

  const requestFrame = () => {
    if (frame || !isOnScreen) return;
    clearTimeout(restingTimer);
    frame = requestAnimationFrame(tick);
  };

  const tick = (time: number) => {
    frame = 0;
    const elapsedTime = Math.min(
      MAX_ELAPSED_TIME,
      time - (previousTime ?? time - 16)
    );

    // Also checked while the pointer moves: the squares away from it would
    // freeze, then jump to their new look.
    const isRestingFrameDue =
      isAnimatedAtRest && time - lastFullPaintTime >= restingFrameInterval;

    if (isColorOutdated) updateColor();

    const changedSquares = updateActiveSquares(elapsedTime);
    if (isColorOutdated || isRestingFrameDue) paintAll(time);
    else repaintCells(changedSquares, time);
    isColorOutdated = false;

    const hasMoved = changedSquares.length > 0;
    previousTime = hasMoved ? time : null;

    if (hasMoved) {
      requestFrame();
    } else if (isAnimatedAtRest) {
      restingTimer = setTimeout(requestFrame, restingFrameInterval);
    }
  };

  const stop = () => {
    cancelAnimationFrame(frame);
    clearTimeout(restingTimer);
    frame = 0;
    previousTime = null;
  };

  const resize = () => {
    const { clientWidth, clientHeight } = canvas;
    const pixelRatio = Math.min(MAX_PIXEL_RATIO, window.devicePixelRatio || 1);
    const pixelWidth = Math.round(clientWidth * pixelRatio);
    const pixelHeight = Math.round(clientHeight * pixelRatio);

    const isUnchanged =
      clientWidth === width &&
      clientHeight === height &&
      canvas.width === pixelWidth &&
      canvas.height === pixelHeight;
    if (isUnchanged) return;

    const previousSquares = squares;
    const previousColumnCount = columnCount;
    const previousCellSize = cellSize;

    width = clientWidth;
    height = clientHeight;
    if (typeof cellSizeOption === 'function') cellSize = cellSizeOption(width);
    columnCount = Math.ceil(width / cellSize);
    rowCount = Math.ceil(height / cellSize);
    activeSquares.clear();

    squares = Array.from({ length: columnCount * rowCount }, (_, index) => {
      const column = index % columnCount;
      const row = Math.floor(index / columnCount);
      const centerX = (column + 0.5) * cellSize;
      const centerY = (row + 0.5) * cellSize;
      const seed = createSquare({
        column,
        row,
        xRatio: Math.min(1, centerX / width),
        yRatio: Math.min(1, centerY / height),
        columnCount,
        rowCount,
        cellSize,
      });
      if (!seed) return null;

      // Keeps the effect of the pointer: it would flash off otherwise.
      const previousSquare =
        cellSize === previousCellSize && column < previousColumnCount
          ? previousSquares[row * previousColumnCount + column]
          : null;
      const square: Square<Seed> = {
        seed,
        centerX,
        centerY,
        pointerLevel: previousSquare?.pointerLevel ?? 0,
      };
      if (square.pointerLevel > 0) activeSquares.add(square);
      return square;
    });

    // Resizing clears the canvas and resets its context, so both are restored
    // before the next paint to avoid a blank frame.
    canvas.width = pixelWidth;
    canvas.height = pixelHeight;
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    updateColor();
    paintAll(performance.now());
    requestFrame();
  };

  const handlePointerMove = ({ clientX, clientY }: PointerEvent) => {
    pointer = { clientX, clientY };
    requestFrame();
  };

  const handlePointerLeave = () => {
    pointer = null;
    requestFrame();
  };

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);
  // Catches a move to a screen with another pixel ratio, for the same size.
  window.addEventListener('resize', resize);

  const visibilityObserver = new IntersectionObserver((entries) => {
    isOnScreen = entries.at(-1)?.isIntersecting ?? true;
    if (isOnScreen) requestFrame();
    else stop();
  });
  visibilityObserver.observe(canvas);

  const page = document.documentElement;
  if (!hasReducedMotion) {
    window.addEventListener('pointermove', handlePointerMove, {
      passive: true,
    });
    page.addEventListener('pointerleave', handlePointerLeave);
  }

  return {
    repaint: () => {
      isColorOutdated = true;
      requestFrame();
    },
    destroy: () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
      page.removeEventListener('pointerleave', handlePointerLeave);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      stop();
    },
  };
};
