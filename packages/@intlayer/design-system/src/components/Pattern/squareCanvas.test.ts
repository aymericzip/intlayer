import { afterEach, beforeEach, describe, expect, it, spyOn } from 'bun:test';
import {
  createSquareCanvas,
  type SquareCanvasOptions,
  type SquarePlacement,
} from './squareCanvas';

const CELL_SIZE = 10;

type Seed = { fadeDuration: number };

const originalGlobals = {
  requestAnimationFrame: globalThis.requestAnimationFrame,
  cancelAnimationFrame: globalThis.cancelAnimationFrame,
  ResizeObserver: globalThis.ResizeObserver,
  IntersectionObserver: globalThis.IntersectionObserver,
  matchMedia: window.matchMedia,
};

let pendingFrame: FrameRequestCallback | null = null;
let time = 0;
let size = { width: 200, height: 100 };
let triggerResize: () => void = () => undefined;
let triggerVisibility: (isIntersecting: boolean) => void = () => undefined;
let fillCount = 0;
let levels: number[] = [];
let destroy: () => void = () => undefined;

/** Runs the frames until the loop parks itself, returns how many ran. */
const runFrames = (limit = 2000): number => {
  let count = 0;
  while (pendingFrame && count < limit) {
    const callback = pendingFrame;
    pendingFrame = null;
    time += 16;
    callback(time);
    count++;
  }
  return count;
};

const movePointer = (clientX: number, clientY: number) =>
  window.dispatchEvent(
    new MouseEvent('pointermove', { clientX, clientY }) as PointerEvent
  );

const createCanvas = (options: Partial<SquareCanvasOptions<Seed>> = {}) => {
  const canvas = document.createElement('canvas');
  document.body.append(canvas);
  Object.defineProperties(canvas, {
    clientWidth: { get: () => size.width },
    clientHeight: { get: () => size.height },
  });
  spyOn(canvas, 'getBoundingClientRect').mockImplementation(
    () => new DOMRect(0, 0, size.width, size.height)
  );
  const context = {
    clearRect: () => undefined,
    setTransform: () => undefined,
    fillRect: () => {
      fillCount++;
    },
  } as unknown as CanvasRenderingContext2D;
  spyOn(canvas, 'getContext').mockImplementation((() => context) as never);

  const squareCanvas = createSquareCanvas<Seed>(canvas, {
    cellSize: CELL_SIZE,
    radius: 30,
    isReachableFromOutside: false,
    createSquare: () => ({ fadeDuration: 200 }),
    getAppearance: (_seed, pointerLevel) => {
      levels.push(pointerLevel);
      return { opacity: 1, size: 8 };
    },
    ...options,
  });
  destroy = squareCanvas.destroy;
  triggerResize();
  runFrames();
  fillCount = 0;
  levels = [];
  return canvas;
};

describe('createSquareCanvas', () => {
  beforeEach(() => {
    pendingFrame = null;
    time = 0;
    size = { width: 200, height: 100 };

    globalThis.requestAnimationFrame = (callback) => {
      pendingFrame = callback;
      return 1;
    };
    globalThis.cancelAnimationFrame = () => {
      pendingFrame = null;
    };
    globalThis.ResizeObserver = class {
      constructor(callback: () => void) {
        triggerResize = callback;
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    } as unknown as typeof ResizeObserver;
    globalThis.IntersectionObserver = class {
      constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
        triggerVisibility = (isIntersecting) => callback([{ isIntersecting }]);
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    } as unknown as typeof IntersectionObserver;
    window.matchMedia = (() => ({ matches: false })) as never;
  });

  afterEach(() => {
    destroy();
    document.body.replaceChildren();
    document.documentElement.removeAttribute('dir');
    Object.assign(globalThis, originalGlobals);
    window.matchMedia = originalGlobals.matchMedia;
  });

  it('repaints only the squares near the pointer, then stops', () => {
    createCanvas();
    movePointer(100, 50);
    const callback = pendingFrame;
    pendingFrame = null;
    callback?.(time + 16);

    expect(fillCount).toBeGreaterThan(0);
    // A disc of 30px holds about 28 of the 200 squares.
    expect(fillCount).toBeLessThan(40);
    expect(runFrames()).toBeLessThan(200);
    expect(pendingFrame).toBeNull();
  });

  it('paints nothing when the pointer is out of reach', () => {
    createCanvas();
    movePointer(100, 400);
    expect(runFrames()).toBe(1);
    expect(fillCount).toBe(0);
  });

  it('keeps the effect of the pointer when the canvas is resized', () => {
    createCanvas();
    movePointer(100, 50);
    runFrames();
    levels = [];
    size = { width: 210, height: 106 };
    triggerResize();

    expect(Math.max(...levels)).toBeGreaterThan(0.8);
  });

  it('does not repaint when the size is the same', () => {
    createCanvas();
    triggerResize();
    expect(fillCount).toBe(0);
  });

  it('requests no frame while off screen', () => {
    createCanvas();
    triggerVisibility(false);
    movePointer(100, 50);
    expect(pendingFrame).toBeNull();

    triggerVisibility(true);
    expect(pendingFrame).not.toBeNull();
  });

  it('follows the pointer in a mirrored canvas', () => {
    const paintedColumns: number[] = [];
    const canvas = createCanvas({
      createSquare: ({ column }) => ({ fadeDuration: column }),
      getAppearance: ({ fadeDuration }) => {
        paintedColumns.push(fadeDuration);
        return { opacity: 1, size: 8 };
      },
    });
    canvas.style.direction = 'rtl';
    paintedColumns.length = 0;
    movePointer(195, 50);
    runFrames();

    expect(Math.max(...paintedColumns)).toBeLessThan(4);
  });

  it('gets the size of its cells from its width', () => {
    const placements: SquarePlacement[] = [];
    createCanvas({
      cellSize: (canvasWidth) => canvasWidth / 10,
      createSquare: (placement) => {
        placements.push(placement);
        return { fadeDuration: 200 };
      },
    });

    expect(placements).toHaveLength(50);
    expect(placements[0]).toMatchObject({
      cellSize: 20,
      columnCount: 10,
      rowCount: 5,
    });
  });
});
