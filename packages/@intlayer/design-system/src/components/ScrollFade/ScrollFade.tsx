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

export type ScrollFadeOrientation = 'vertical' | 'horizontal' | 'both';

export type ScrollFadeProps = HTMLAttributes<HTMLDivElement> & {
  /** Scroll axis. Defaults to `vertical`. */
  orientation?: ScrollFadeOrientation;
  /** Maximum length of each fade, in pixels. Defaults to `32`. */
  fadeSize?: number;
  ref?: Ref<HTMLDivElement>;
};

/** CSS variables of the fades, in pixels. */
const FADE_VARIABLES = {
  top: '--scroll-fade-start',
  bottom: '--scroll-fade-end',
  inlineStart: '--scroll-fade-inline-start',
  inlineEnd: '--scroll-fade-inline-end',
  topInset: '--scroll-fade-top-inset',
  inlineEndInset: '--scroll-fade-inline-end-inset',
  direction: '--scroll-fade-direction',
} as const;

/** Marks the scroll containers, to tell apart the nested ones. */
const CONTAINER_ATTRIBUTE = 'data-scroll-fade';

/** Sticky part of a container, ignoring those of the nested containers. */
const findInset = (
  container: HTMLElement,
  side: 'top' | 'end'
): HTMLElement | undefined =>
  Array.from(
    container.querySelectorAll<HTMLElement>(
      `[data-scroll-fade-inset="${side}"]`
    )
  ).find((inset) => inset.closest(`[${CONTAINER_ATTRIBUTE}]`) === container);

/** CSS value of a fade variable, `0px` until it is measured. */
const readLength = (name: keyof typeof FADE_VARIABLES): string =>
  `var(${FADE_VARIABLES[name]},0px)`;

/** The sticky header stays opaque: the fade starts under it. */
const VERTICAL_MASK = `linear-gradient(${[
  'to bottom',
  `black ${readLength('topInset')}`,
  `transparent ${readLength('topInset')}`,
  `black calc(${readLength('topInset')} + ${readLength('top')})`,
  `black calc(100% - ${readLength('bottom')})`,
  'transparent',
].join()})`;

/** The sticky last column stays opaque: the fade ends before it. */
const HORIZONTAL_MASK = `linear-gradient(${[
  `var(${FADE_VARIABLES.direction},to right)`,
  'transparent',
  `black ${readLength('inlineStart')}`,
  `black calc(100% - ${readLength('inlineEndInset')} - ${readLength('inlineEnd')})`,
  `transparent calc(100% - ${readLength('inlineEndInset')})`,
  `black calc(100% - ${readLength('inlineEndInset')})`,
].join()})`;

const MASK_IMAGES: Record<ScrollFadeOrientation, string> = {
  vertical: VERTICAL_MASK,
  horizontal: HORIZONTAL_MASK,
  both: `${VERTICAL_MASK},${HORIZONTAL_MASK}`,
};

const OVERFLOW_CLASS_NAMES: Record<ScrollFadeOrientation, string> = {
  vertical: 'overflow-y-auto',
  horizontal: 'overflow-x-auto',
  both: 'overflow-auto',
};

/** Lengths of the fades at both ends of an axis. */
const getFadeLengths = (
  scrollPosition: number,
  scrollSize: number,
  clientSize: number,
  fadeSize: number
): { start: string; end: string } => {
  const scrollStart = Math.abs(scrollPosition);
  const scrollEnd = Math.max(0, scrollSize - clientSize - scrollStart);

  return {
    start: `${Math.min(scrollStart, fadeSize)}px`,
    end: `${Math.min(scrollEnd, fadeSize)}px`,
  };
};

/**
 * Scroll container that fades out the edges where content continues.
 *
 * A fade grows with the distance already scrolled (up to `fadeSize`) and
 * vanishes once the edge is reached, so nothing is masked when the content
 * fits or the scroll sits at an extremity. Values are written straight to
 * CSS variables, without re-rendering, and on the frame following their
 * measurement: a page mounts dozens of them, and writing right away would force
 * a reflow in the next one measured.
 *
 * A sticky header or last column marked with `data-scroll-fade-inset="top"` or
 * `"end"` is left out of the fades, which then apply next to it.
 *
 * @example
 * <ScrollFade className="max-h-64">{items}</ScrollFade>
 *
 * @example
 * <ScrollFade orientation="horizontal">{tabs}</ScrollFade>
 *
 * @example
 * <ScrollFade orientation="both" className="max-h-96">{table}</ScrollFade>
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

  const cancelWriteRef = useRef<(() => void) | null>(null);
  const writtenFadeRef = useRef<string | null>(null);

  const updateFade = useCallback(() => {
    const element = elementRef.current;

    if (!element) return;

    const fadeVariables: Record<string, string> = {};

    if (orientation !== 'horizontal') {
      const { start, end } = getFadeLengths(
        element.scrollTop,
        element.scrollHeight,
        element.clientHeight,
        fadeSize
      );
      const header = findInset(element, 'top');

      fadeVariables[FADE_VARIABLES.top] = start;
      fadeVariables[FADE_VARIABLES.bottom] = end;
      fadeVariables[FADE_VARIABLES.topInset] = `${header?.offsetHeight ?? 0}px`;
    }

    if (orientation !== 'vertical') {
      const { start, end } = getFadeLengths(
        element.scrollLeft,
        element.scrollWidth,
        element.clientWidth,
        fadeSize
      );
      const lastColumn = findInset(element, 'end');
      const isRtl = getComputedStyle(element).direction === 'rtl';

      fadeVariables[FADE_VARIABLES.inlineStart] = start;
      fadeVariables[FADE_VARIABLES.inlineEnd] = end;
      fadeVariables[FADE_VARIABLES.inlineEndInset] =
        `${lastColumn?.offsetWidth ?? 0}px`;
      fadeVariables[FADE_VARIABLES.direction] = isRtl ? 'to left' : 'to right';
    }

    const fade = Object.values(fadeVariables).join(' ');

    cancelWriteRef.current?.();
    cancelWriteRef.current = null;

    if (fade === writtenFadeRef.current) return;

    cancelWriteRef.current = scheduleFrameTask(() => {
      cancelWriteRef.current = null;
      writtenFadeRef.current = fade;

      for (const [variable, value] of Object.entries(fadeVariables)) {
        element.style.setProperty(variable, value);
      }
    });
  }, [orientation, fadeSize]);

  useEffect(() => {
    const element = elementRef.current;

    if (!element) return;

    element.addEventListener('scroll', updateFade, { passive: true });
    // Also delivers the initial measurement
    const stopObserving = observeScrollExtent(element, updateFade);
    // Sticky parts can be resized while the scroll extent stays the same
    const insetObserver = new ResizeObserver(updateFade);

    for (const side of ['top', 'end'] as const) {
      const inset = findInset(element, side);

      if (inset) insetObserver.observe(inset);
    }

    return () => {
      cancelWriteRef.current?.();
      cancelWriteRef.current = null;
      element.removeEventListener('scroll', updateFade);
      stopObserving();
      insetObserver.disconnect();
    };
  }, [updateFade]);

  return (
    <div
      {...{ [CONTAINER_ATTRIBUTE]: '' }}
      ref={composeRefs(elementRef, ref)}
      className={cn(OVERFLOW_CLASS_NAMES[orientation], className)}
      style={{
        maskImage: MASK_IMAGES[orientation],
        WebkitMaskImage: MASK_IMAGES[orientation],
        // Both masks apply, instead of adding up
        maskComposite: orientation === 'both' ? 'intersect' : undefined,
        ...style,
      }}
      {...props}
    >
      {children}
    </div>
  );
};
