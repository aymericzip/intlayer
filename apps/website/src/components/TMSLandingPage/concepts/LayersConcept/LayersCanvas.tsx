import { Logo } from '@intlayer/design-system/logo';
import { cn } from '@intlayer/design-system/utils';
import { useReducedMotion } from 'framer-motion';
import { type FC, type RefObject, useEffect, useRef, useState } from 'react';

type LayersCanvasProps = {
  /** Element holding the `[data-story-step]` sections. */
  storyRef: RefObject<HTMLElement | null>;
};

/**
 * Decorative 3D logo behind the story. The flat logo stands in until the scene
 * is loaded, and stays when the canvas is unavailable.
 */
export const LayersCanvas: FC<LayersCanvasProps> = ({ storyRef }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isReady, setIsReady] = useState(false);
  const isMotionReduced = useReducedMotion() ?? false;

  useEffect(() => {
    let dispose: (() => void) | undefined;
    let isCancelled = false;

    const load = async () => {
      const [{ createLayersScene }] = await Promise.all([
        import('./createLayersScene'),
        document.fonts.ready,
      ]);
      const canvas = canvasRef.current;
      const story = storyRef.current;
      if (isCancelled || !canvas || !story) return;

      dispose = createLayersScene({
        canvas,
        anchors: Array.from(
          story.querySelectorAll<HTMLElement>('[data-story-step]')
        ),
        isMotionReduced,
      });
      setIsReady(true);
    };

    load().catch(() => setIsReady(false));

    return () => {
      isCancelled = true;
      dispose?.();
    };
  }, [storyRef, isMotionReduced]);

  return (
    <div aria-hidden className="relative size-full">
      <div
        className={cn(
          'absolute inset-0 flex items-center justify-center transition-opacity duration-500 lg:inset-s-[46%]',
          isReady && 'opacity-0'
        )}
      >
        <Logo className="size-40 lg:size-72" />
      </div>
      <canvas
        ref={canvasRef}
        className={cn(
          'absolute inset-0 size-full transition-opacity duration-500',
          !isReady && 'opacity-0'
        )}
      />
    </div>
  );
};
