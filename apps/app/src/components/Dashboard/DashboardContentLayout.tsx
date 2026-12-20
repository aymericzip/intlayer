import { cn } from '@intlayer/design-system/utils';
import {
  type FC,
  type PropsWithChildren,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
} from 'react';
import { DashboardScrollContext } from './DashboardScrollContext';

const BAND_HEIGHT = 44;
const CELL = 2;

// 4x4 Bayer ordered-dither thresholds, normalized to [0, 1).
const BAYER_4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
].map((row) => row.map((v) => (v + 0.5) / 16));

const DitherBand: FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const draw = () => {
      const dpr = window.devicePixelRatio || 1;
      const width = canvas.clientWidth;
      const height = BAND_HEIGHT;
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const borderColor = getComputedStyle(canvas)
        .getPropertyValue('--border')
        .trim();
      ctx.fillStyle = borderColor || '#8a8a8a';
      const cols = Math.ceil(width / CELL);
      const rows = Math.ceil(height / CELL);

      for (let gy = 0; gy < rows; gy++) {
        const t = (gy * CELL) / height;
        const density = 0.72 * (1 - t) ** 1.6;
        for (let gx = 0; gx < cols; gx++) {
          const threshold = BAYER_4[gy & 3][gx & 3];
          if (threshold < density) {
            ctx.fillRect(gx * CELL, gy * CELL, CELL, CELL);
          }
        }
      }
    };

    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[44px] w-full"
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
