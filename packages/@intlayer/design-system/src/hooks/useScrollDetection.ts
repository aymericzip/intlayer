'use client';

import { observeScrollExtent } from '@utils/observeScrollExtent';
import { scheduleLayoutRead } from '@utils/scheduleLayoutRead';
import { useCallback, useEffect, useState } from 'react';
import { useGetElementOrWindow } from './useGetElementOrWindow';
import { useScrollBlockage } from './useScrollBlockage';

type useScrollDetectionProps = {
  isEnabled?: boolean;
  delta?: number; // how much user has to scroll to trigger the event
  deltaFromTop?: number; // how much user has to scroll from top to detect if the user has been scrolled
  onScrollDown?: (e: WheelEvent) => void;
  onScrollUp?: (e: WheelEvent) => void;
  element?: HTMLElement; // The element to detect the scroll on. If not defined, the window.document.body will be used
};

export const useScrollDetection = (props?: useScrollDetectionProps) => {
  const {
    isEnabled = true,
    delta = 5,
    deltaFromTop = 0,
    onScrollDown,
    onScrollUp,
    element,
  } = props ?? {};

  const [isScrolled, setIsScrolled] = useState<boolean>(false);
  const [isScrollable, setIsScrollable] = useState<boolean>(false);

  // Starts over at the top once enabled again
  if (!isEnabled && isScrolled) setIsScrolled(false);

  const { isScrollBlocked } = useScrollBlockage();
  const containerElement = useGetElementOrWindow(element);

  const onMobileMove = useCallback(
    (event: globalThis.TouchEvent) => {
      const startY = event.touches?.[0]?.clientY ?? 0;

      const onMove = (event: globalThis.TouchEvent) => {
        if (isEnabled) {
          const currentY = event.touches?.[0]?.clientY ?? 0;
          const deltaY = startY - currentY;

          setIsScrolled(deltaY > 0);

          containerElement?.removeEventListener('touchmove', onMove);
        }
      };

      containerElement?.addEventListener('touchmove', onMove);
    },
    [isEnabled, containerElement]
  );

  const onScroll = useCallback(
    (e: WheelEvent) => {
      const isScrolledDown = e.deltaY > 0;

      if (isEnabled && !isScrollBlocked && isScrollable) {
        const isDeTected = Math.abs(e.deltaY) > Math.abs(delta);

        if (isDeTected) {
          if (isScrolledDown) {
            onScrollDown?.(e);
          } else {
            onScrollUp?.(e);
          }
        }

        setIsScrolled(window.scrollY > deltaFromTop);
      }
    },
    [isEnabled, isScrollBlocked, isScrollable]
  );

  useEffect(() => {
    if (isEnabled) {
      containerElement?.addEventListener('wheel', onScroll, { passive: true });
      containerElement?.addEventListener('touchstart', onMobileMove, {
        passive: true,
      });
    }

    return () => {
      containerElement?.removeEventListener('wheel', onScroll);
      containerElement?.removeEventListener('touchstart', onMobileMove);
    };
  }, [isEnabled, onScroll, onMobileMove, containerElement]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    /**
     * Measured once the page is laid out rather than from mount, where the
     * read would flush the layout of the whole document inside the hydration
     * commit. The observer also keeps the answer true as the content grows.
     *
     * The read waits for the next frame: other observers of the same delivery
     * may commit React updates before this one, which dirties the layout.
     */
    const detectIsScrollable = () => {
      const nextIsScrollable =
        window.innerHeight < window.document.body.scrollHeight;

      setIsScrollable((previousIsScrollable) =>
        previousIsScrollable === nextIsScrollable
          ? previousIsScrollable
          : nextIsScrollable
      );
    };

    let cancelDetection: (() => void) | null = null;

    const stopObserving = observeScrollExtent(
      window.document.documentElement,
      () => {
        cancelDetection = scheduleLayoutRead(detectIsScrollable);
      }
    );

    return () => {
      cancelDetection?.();
      stopObserving();
    };
  }, []);

  return { isScrolled, isScrollable };
};
