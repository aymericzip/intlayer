'use client';

import { cn } from '@utils/cn';
import { composeRefs } from '@utils/composeRefs';
import { observeScrollExtent } from '@utils/observeScrollExtent';
import { scheduleFrameTask } from '@utils/scheduleFrameTask';
import {
  type FC,
  type HTMLAttributes,
  type Ref,
  useCallback,
  useEffect,
  useRef,
} from 'react';

export type ScrollFadeOrientation = 'vertical' | 'horizontal';

export type ScrollFadeProps = HTMLAttributes<HTMLDivElement> & {
  /** Scroll axis. Defaults to `vertical`. */
  orientation?: ScrollFadeOrientation;
  /** Maximum length of each fade, in pixels. Defaults to `32`. */
  fadeSize?: number;
  ref?: Ref<HTMLDivElement>;
};

const START_VARIABLE = '--scroll-fade-start';
const END_VARIABLE = '--scroll-fade-end';
const DIRECTION_VARIABLE = '--scroll-fade-direction';

const MASK_GRADIENT = `linear-gradient(var(${DIRECTION_VARIABLE},to bottom),transparent,black var(${START_VARIABLE},0px),black calc(100% - var(${END_VARIABLE},0px)),transparent)`;

/**
 * Scroll container that fades out the edges where content continues.
 *
 * A fade grows with the distance already scrolled (up to `fadeSize`) and
 * vanishes once the edge is reached, so nothing is masked when the content
 * fits or the scroll sits at an extremity. Values are written straight to
 * CSS variables, without re-rendering.
 *
 * @example
 * <ScrollFade className="max-h-64">{items}</ScrollFade>
 *
 * @example
 * <ScrollFade orientation="horizontal">{tabs}</ScrollFade>
 */
export const ScrollFade: FC<ScrollFadeProps> = ({
  orientation = 'vertical',
  fadeSize = 32,
  className,
  style,
  children,
  ref,
  ...props
}) => {
  const elementRef = useRef<HTMLDivElement>(null);

  const updateFade = useCallback(() => {
    const element = elementRef.current;

    if (!element) return;

    const isVertical = orientation === 'vertical';
    const isRtl = getComputedStyle(element).direction === 'rtl';

    const scrollStart = Math.abs(
      isVertical ? element.scrollTop : element.scrollLeft
    );
    const maxScroll = isVertical
      ? element.scrollHeight - element.clientHeight
      : element.scrollWidth - element.clientWidth;
    const scrollEnd = Math.max(0, maxScroll - scrollStart);

    let direction = 'to bottom';

    if (!isVertical) direction = isRtl ? 'to left' : 'to right';

    element.style.setProperty(DIRECTION_VARIABLE, direction);
    element.style.setProperty(
      START_VARIABLE,
      `${Math.min(scrollStart, fadeSize)}px`
    );
    element.style.setProperty(
      END_VARIABLE,
      `${Math.min(scrollEnd, fadeSize)}px`
    );
  }, [orientation, fadeSize]);

  useEffect(() => {
    const element = elementRef.current;

    if (!element) return;

    // Measuring here would force a layout of the page being committed
    const cancelMeasurement = scheduleFrameTask(updateFade);
    element.addEventListener('scroll', updateFade, { passive: true });
    const stopObserving = observeScrollExtent(element, updateFade);

    return () => {
      cancelMeasurement();
      element.removeEventListener('scroll', updateFade);
      stopObserving();
    };
  }, [updateFade]);

  return (
    <div
      ref={composeRefs(elementRef, ref)}
      className={cn(
        orientation === 'vertical' ? 'overflow-y-auto' : 'overflow-x-auto',
        className
      )}
      style={{
        maskImage: MASK_GRADIENT,
        WebkitMaskImage: MASK_GRADIENT,
        ...style,
      }}
      {...props}
    >
      {children}
    </div>
  );
};
