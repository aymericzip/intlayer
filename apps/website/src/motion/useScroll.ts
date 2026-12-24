import { scheduleFrameTask } from '@intlayer/design-system/utils';
import { type RefObject, useEffect } from 'react';
import { type MotionValue, useMotionValue } from './motionValue';
import { getScrollProgress, type ScrollOffset } from './scrollProgress';

type UseScrollOptions = {
  target: RefObject<HTMLElement | null>;
  offset: readonly [start: ScrollOffset, end: ScrollOffset];
};

/** Position in the page, whatever the transforms applied to the element. */
const getPageTop = (element: HTMLElement): number => {
  let top = 0;
  let current: Element | null = element;

  while (current instanceof HTMLElement) {
    top += current.offsetTop;
    current = current.offsetParent;
  }

  return top;
};

/** Follows the native scroll while the target crosses the screen. */
export const useScroll = ({
  target,
  offset: [startOffset, endOffset],
}: UseScrollOptions): { scrollYProgress: MotionValue<number> } => {
  const scrollYProgress = useMotionValue(0);

  useEffect(() => {
    const element = target.current;
    if (!element) return;

    const update = () =>
      scrollYProgress.set(
        getScrollProgress(
          {
            scrollTop: window.scrollY,
            targetTop: getPageTop(element),
            targetHeight: element.clientHeight,
            viewportHeight: document.documentElement.clientHeight,
          },
          [startOffset, endOffset]
        )
      );

    let cancelUpdate = scheduleFrameTask(update);
    const scheduleUpdate = () => {
      cancelUpdate = scheduleFrameTask(update);
    };

    // The body grows when a section above the target loads
    const resizeObserver = new ResizeObserver(scheduleUpdate);
    resizeObserver.observe(document.body);
    resizeObserver.observe(element);
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);

    return () => {
      cancelUpdate();
      resizeObserver.disconnect();
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, [target, startOffset, endOffset, scrollYProgress]);

  return { scrollYProgress };
};
