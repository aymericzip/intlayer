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

const CELL = 5;
const GAP = 1;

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

const DitherBand: FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    // Wait until the theme is resolved so `--border` is the right palette.
    if (!resolvedTheme) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const draw = () => {
      const dpr = window.devicePixelRatio || 1;
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (width <= 0 || height <= 0) return;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const computedStyle = getComputedStyle(canvas);
      const borderColor =
        computedStyle.getPropertyValue('--border').trim() ||
        computedStyle.getPropertyValue('--neutral').trim();
      if (!borderColor) return;
      ctx.fillStyle = borderColor;
      const cols = Math.ceil(width / CELL);
      const rows = Math.ceil(height / CELL);

      for (let gy = 0; gy < rows; gy++) {
        for (let gx = 0; gx < cols; gx++) {
          const nx = (gx * CELL + CELL / 2) / width;
          const ny = (gy * CELL + CELL / 2) / height;

          // Squares: dense on the right, fading to the left. The top
          // empties out faster than the bottom, anchoring the density
          // at the bottom edge.
          const base = 0.72 * nx ** 1.15;
          const mask = ny ** (0.35 + 2.5 * (1 - nx));
          const noise = valueNoise(gx / 5, gy / 2, 1337);
          const grain = hash2d(gx, gy, 7331);
          const level =
            base * mask * (0.55 + 0.9 * noise) * (grain < 0.86 ? 1 : 0.4);
          const alpha = Math.min(1, level * 1.9);
          if (alpha < 0.05) continue;

          ctx.globalAlpha = alpha;
          ctx.fillRect(gx * CELL, gy * CELL, CELL - GAP, CELL - GAP);
        }
      }
      ctx.globalAlpha = 1;
    };

    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    return () => observer.disconnect();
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
