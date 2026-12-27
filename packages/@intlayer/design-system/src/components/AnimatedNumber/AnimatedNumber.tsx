'use client';

import { cn } from '@utils/cn';
import {
  type FC,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { useLocale } from 'react-intlayer';

/** Milliseconds the first count lasts. */
const APPEARANCE_DURATION = 1200;

/** Milliseconds the number takes to reach a new value. */
const UPDATE_DURATION = 500;

/**
 * Longest time one frame advances the count, in milliseconds. A blocked main
 * thread, as during hydration, then pauses the count rather than skipping it.
 */
const MAX_FRAME_DURATION = 50;

export type AnimatedNumberFormat =
  | Intl.NumberFormatOptions
  | ((value: number) => string);

export type AnimatedNumberProps = {
  value: number;
  /** Options of `Intl.NumberFormat`, or a function for custom units. */
  format?: AnimatedNumberFormat;
  /**
   * Counts from this value as soon as it is mounted, even over server-rendered
   * HTML, instead of from zero once on screen. Read on mount only.
   *
   * The server then renders this value: write the final one next to it for
   * assistive technologies.
   */
  startValue?: number;
  className?: string;
};

const subscribeToNothing = () => () => {};

/** Whether the component is mounted over server-rendered HTML. */
const useIsHydrated = (): boolean => {
  const isHydrating = useSyncExternalStore(
    subscribeToNothing,
    () => false,
    () => true
  );
  const [isHydrated] = useState(isHydrating);

  return isHydrated;
};

/** Expo ease-out: fast start, long settle on the final value. */
const easeOut = (progress: number): number =>
  progress >= 1 ? 1 : 1 - 2 ** (-10 * progress);

const canAnimate = (): boolean =>
  typeof IntersectionObserver !== 'undefined' &&
  !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * Formatter of the intermediate values. They keep the number of decimals of the
 * final value, so that an integer never shows decimals while it counts.
 */
const getFrameFormatter = (
  value: number,
  locale: string,
  format?: AnimatedNumberFormat
): ((frameValue: number) => string) => {
  if (typeof format === 'function') return format;

  const fractionDigits =
    new Intl.NumberFormat(locale, format)
      .formatToParts(value)
      .find(({ type }) => type === 'fraction')?.value.length ?? 0;
  const frameFormat = new Intl.NumberFormat(locale, {
    ...format,
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  });

  return (frameValue) => frameFormat.format(frameValue);
};

/**
 * Localized number that counts up from zero the first time it is on screen,
 * then from its previous value to each new one.
 *
 * The final value is always what React renders: it is what crawlers, visitors
 * without JavaScript and visitors who reduce motion read. A number already on
 * screen at hydration stays still rather than restarting from zero. Only
 * `startValue` changes both.
 *
 * Avoid it inside an `aria-live` region, which would announce every step.
 */
export const AnimatedNumber: FC<AnimatedNumberProps> = ({
  value,
  format,
  startValue,
  className,
}) => {
  const { locale } = useLocale();
  const isHydrated = useIsHydrated();
  const elementRef = useRef<HTMLSpanElement>(null);
  /** Value on screen, `null` until the number has been seen. */
  const displayedValue = useRef<number | null>(null);
  const [initialValue] = useState(startValue);

  const text =
    typeof format === 'function'
      ? format(value)
      : new Intl.NumberFormat(locale, format).format(value);

  useLayoutEffect(() => {
    const element = elementRef.current;
    const textNode = element?.firstChild;
    if (!element || !textNode) return;

    let frame = 0;

    const settle = () => {
      displayedValue.current = value;
      textNode.nodeValue = text;
      element.style.minWidth = '';
    };

    const countFrom = (previousValue: number, duration: number) => {
      const formatFrame = getFrameFormatter(value, locale, format);
      let previousTime: number | undefined;
      let elapsedTime = 0;

      const showProgress = (progress: number) => {
        const frameValue = previousValue + (value - previousValue) * progress;
        displayedValue.current = frameValue;
        textNode.nodeValue = formatFrame(frameValue);
      };

      const step = (time: number) => {
        elapsedTime += Math.min(
          time - (previousTime ?? time),
          MAX_FRAME_DURATION
        );
        previousTime = time;
        const progress = elapsedTime / duration;

        if (progress >= 1) {
          settle();
          return;
        }

        showProgress(easeOut(progress));
        frame = requestAnimationFrame(step);
      };

      showProgress(0);
      frame = requestAnimationFrame(step);
    };

    const stop = () => cancelAnimationFrame(frame);

    if (!canAnimate() || !Number.isFinite(value)) {
      delete element.dataset.pending;
      settle();
      return;
    }

    displayedValue.current ??= initialValue ?? null;

    if (displayedValue.current !== null) {
      if (displayedValue.current === value) {
        settle();
        return;
      }

      countFrom(
        displayedValue.current,
        displayedValue.current === initialValue
          ? APPEARANCE_DURATION
          : UPDATE_DURATION
      );
      return stop;
    }

    // Hidden rather than set to zero: assistive technologies and the search of
    // the browser still find the final value
    if (!isHydrated) element.dataset.pending = '';

    const observer = new IntersectionObserver((entries) => {
      const entry = entries.at(-1);
      if (!entry) return;

      if (!entry.isIntersecting) {
        element.dataset.pending = '';
        return;
      }

      observer.disconnect();

      // On screen since the server render
      if (element.dataset.pending === undefined) {
        settle();
        return;
      }

      // Room of the final value, so that nothing moves around the number
      element.style.minWidth = `${entry.boundingClientRect.width}px`;
      countFrom(0, APPEARANCE_DURATION);
      delete element.dataset.pending;
    });

    observer.observe(element);

    return () => {
      observer.disconnect();
      stop();
    };
    // `text` stands for `format`, often an object written in the JSX
    // oxlint-disable-next-line react/exhaustive-deps -- see above
  }, [value, text, locale, isHydrated, initialValue]);

  return (
    <span
      ref={elementRef}
      className={cn(
        'inline-block tabular-nums not-print:data-pending:opacity-0',
        className
      )}
    >
      {initialValue === undefined
        ? text
        : getFrameFormatter(value, locale, format)(initialValue)}
    </span>
  );
};
