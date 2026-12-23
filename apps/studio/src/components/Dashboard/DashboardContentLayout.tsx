import { cn } from '@intlayer/design-system/utils';
import {
  type FC,
  type PropsWithChildren,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
} from 'react';
import { useTheme } from '#/providers/ThemeProvider';
import { DashboardScrollContext } from './DashboardScrollContext';

/** Distance between two squares, and space left between them, in pixels. */
const CELL = 7;
const GAP = 2;

/** Share of its opacity that a square loses at the lowest of its shimmer. */
const SHIMMER_DEPTH = 0.35;

/** Shortest and longest shimmer cycles of a square, in ms. */
const MIN_SHIMMER_DURATION = 3500;
const MAX_SHIMMER_DURATION = 8000;

/** Time between two frames, in ms: the shimmer is too slow to need more. */
const FRAME_INTERVAL = 80;

type DitherSquare = {
  x: number;
  y: number;
  opacity: number;
  /** Start of the shimmer in its cycle, in [0, 1). */
  phase: number;
  shimmerDuration: number;
};

/** Deterministic 2D hash in [0, 1), so the mosaic is stable across redraws. */
const hash2d = (x: number, y: number, seed: number): number => {
  let h =
    Math.imul(x, 374761393) +
    Math.imul(y, 668265263) +
    Math.imul(seed, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
};

/** Smooth value noise in [0, 1) — clusters the squares into patches. */
const valueNoise = (x: number, y: number, seed: number): number => {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash2d(xi, yi, seed);
  const b = hash2d(xi + 1, yi, seed);
  const c = hash2d(xi, yi + 1, seed);
  const d = hash2d(xi + 1, yi + 1, seed);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};

/**
 * Squares of the band: dense on the right, fading to the left. The top empties
 * out faster than the bottom, anchoring the density at the bottom edge.
 */
const createDitherSquares = (width: number, height: number): DitherSquare[] => {
  const columnCount = Math.ceil(width / CELL);
  const rowCount = Math.ceil(height / CELL);

  return Array.from({ length: columnCount * rowCount }, (_, index) => {
    const column = index % columnCount;
    const row = Math.floor(index / columnCount);
    const xRatio = Math.min(1, ((column + 0.5) * CELL) / width);
    const yRatio = Math.min(1, ((row + 0.5) * CELL) / height);

    const base = 0.72 * xRatio ** 1.15;
    const mask = yRatio ** (0.35 + 2.5 * (1 - xRatio));
    const noise = valueNoise(column / 5, row / 2, 1337);
    const grain = hash2d(column, row, 7331) < 0.86 ? 1 : 0.4;

    return {
      x: column * CELL,
      y: row * CELL,
      opacity: Math.min(1, base * mask * (0.55 + 0.9 * noise) * grain * 1.9),
      phase: hash2d(column, row, 97),
      shimmerDuration:
        MIN_SHIMMER_DURATION +
        (MAX_SHIMMER_DURATION - MIN_SHIMMER_DURATION) *
          hash2d(column, row, 193),
    };
  }).filter(({ opacity }) => opacity >= 0.05);
};

/** Mosaic of small squares behind the title, shimmering slowly. */
const DitherBand: FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    // Wait until the theme is resolved so `--border` is the right palette.
    if (!resolvedTheme) return;
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;

    let squares: DitherSquare[] = [];
    let animationFrame = 0;
    let previousTime = 0;

    const draw = (time: number) => {
      context.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);

      for (const { x, y, opacity, phase, shimmerDuration } of squares) {
        const cycle = 2 * Math.PI * (time / shimmerDuration + phase);
        const dimming = (SHIMMER_DEPTH * (1 + Math.sin(cycle))) / 2;

        context.globalAlpha = opacity * (1 - dimming);
        context.fillRect(x, y, CELL - GAP, CELL - GAP);
      }
    };

    const resize = () => {
      const { clientWidth, clientHeight } = canvas;
      if (clientWidth <= 0 || clientHeight <= 0) return;

      const pixelRatio = window.devicePixelRatio || 1;
      canvas.width = Math.round(clientWidth * pixelRatio);
      canvas.height = Math.round(clientHeight * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

      // Resizing resets the context, its color included.
      const computedStyle = getComputedStyle(canvas);
      context.fillStyle =
        computedStyle.getPropertyValue('--border').trim() ||
        computedStyle.getPropertyValue('--neutral').trim();

      squares = createDitherSquares(clientWidth, clientHeight);
      draw(previousTime);
    };

    const animate = (time: number) => {
      animationFrame = requestAnimationFrame(animate);
      if (time - previousTime < FRAME_INTERVAL) return;

      previousTime = time;
      draw(time);
    };

    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    const hasReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (!hasReducedMotion) animationFrame = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationFrame);
      resizeObserver.disconnect();
    };
  }, [resolvedTheme]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none absolute inset-0 z-0 h-full w-full"
    />
  );
};

type DashboardContentLayoutProps = PropsWithChildren<{
  title: ReactNode;
  className?: string;
}>;

export const DashboardContentLayout: FC<DashboardContentLayoutProps> = ({
  title,
  children,
  className,
}) => {
  const h1Ref = useRef<HTMLHeadingElement>(null);

  const notifyScroll = useCallback((scrollTop: number) => {
    const el = h1Ref.current;
    if (!el) return;
    const progress = Math.min(scrollTop / 50, 1);
    // Mirror the shrink-title @keyframes: font-size 1.875→1.2rem, padding-top 1.5→0.8rem, padding-bottom 1.5→0.6rem
    el.style.fontSize = `${1.875 - 0.675 * progress}rem`;
    el.style.paddingTop = `${1.5 - 0.7 * progress}rem`;
    el.style.paddingBottom = `${1.5 - 0.9 * progress}rem`;
  }, []);

  return (
    <DashboardScrollContext.Provider value={notifyScroll}>
      <h1
        ref={h1Ref}
        className="sticky top-0 z-30 overflow-hidden border-b border-neutral/20 bg-background p-6 ps-10 text-3xl"
        style={{
          // Fallback CSS scroll-driven animation for pages whose scroll container
          // is the outer overflow-auto (e.g. projects, profile). Inner-scroll pages
          // (dictionary, translate) override these values via notifyScroll() above.
          animationTimeline: 'scroll()',
          animationRange: '0 50px',
          animationName: 'shrink-title',
          animationFillMode: 'both',
          animationTimingFunction: 'linear',
        }}
      >
        <DitherBand />
        <span className="relative z-10">{title}</span>
      </h1>
      <div
        className={cn(
          'relative flex min-h-0 w-full flex-1 flex-col',
          className
        )}
      >
        {children}
      </div>
    </DashboardScrollContext.Provider>
  );
};
