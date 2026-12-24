'use client';

import {
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  useEffect,
  useRef,
  useState,
} from 'react';

/** Time left to press again after a click of an assistive technology. */
const SECOND_CLICK_DELAY_MS = 5000;

/**
 * - `idle`: nothing happens
 * - `pressing`: held, the button fills up
 * - `complete`: held long enough, releasing confirms
 * - `awaitingClick`: activated by an assistive technology, which cannot hold a
 *   button: the next activation confirms
 */
export type LongPressPhase = 'idle' | 'pressing' | 'complete' | 'awaitingClick';

type UseLongPressOptions = {
  onLongPress: () => void;
  durationMs: number;
  isDisabled?: boolean;
};

const isPressKey = ({ key }: KeyboardEvent): boolean =>
  key === 'Enter' || key === ' ';

/**
 * Confirms an action once the button was held for `durationMs`, then released
 * on it. Works with a pointer, with Enter or Space, and with the clicks of a
 * screen reader or a voice control. Releasing early or elsewhere cancels.
 */
export const useLongPress = ({
  onLongPress,
  durationMs,
  isDisabled = false,
}: UseLongPressOptions) => {
  const [phase, setPhase] = useState<LongPressPhase>('idle');
  // Read by events fired before the next render
  const phaseRef = useRef<LongPressPhase>('idle');
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  const changePhase = (nextPhase: LongPressPhase) => {
    clearTimeout(timerRef.current);
    phaseRef.current = nextPhase;
    setPhase(nextPhase);
  };

  const cancel = () => {
    if (phaseRef.current !== 'idle') changePhase('idle');
  };

  const confirm = () => {
    changePhase('idle');
    if (!isDisabled) onLongPress();
  };

  const press = () => {
    if (isDisabled) return;

    changePhase('pressing');
    timerRef.current = setTimeout(() => changePhase('complete'), durationMs);
  };

  const release = () => {
    if (phaseRef.current === 'complete') confirm();
    else if (phaseRef.current === 'pressing') cancel();
  };

  const isHeld = phase === 'pressing' || phase === 'complete';

  // The release is missed once the button is hidden or disabled meanwhile
  useEffect(() => {
    if (!isHeld) return;

    if (isDisabled) {
      cancel();
      return;
    }

    document.addEventListener('pointerup', cancel);

    return () => document.removeEventListener('pointerup', cancel);
  }, [isHeld, isDisabled]);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  return {
    phase,
    longPressProps: {
      onPointerDown: (event: PointerEvent<HTMLButtonElement>) => {
        if (event.button !== 0) return;

        // Touch captures the pointer: `pointerleave` would not fire
        const { currentTarget, pointerId } = event;

        if (currentTarget.hasPointerCapture?.(pointerId)) {
          currentTarget.releasePointerCapture(pointerId);
        }
        press();
      },
      onPointerUp: release,
      onPointerLeave: () => {
        if (phaseRef.current !== 'awaitingClick') cancel();
      },
      onPointerCancel: cancel,
      onBlur: cancel,
      onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => {
        if (!isPressKey(event)) return;

        // No native click: the release of the key confirms
        event.preventDefault();
        // `repeat`: a key held since before the focus does not count
        if (!event.repeat) press();
      },
      onKeyUp: (event: KeyboardEvent<HTMLButtonElement>) => {
        if (!isPressKey(event)) return;

        event.preventDefault();
        release();
      },
      onClick: (event: MouseEvent<HTMLButtonElement>) => {
        // `detail` counts the clicks of a pointer, already handled above
        if (event.detail !== 0) return;

        if (phaseRef.current === 'awaitingClick') {
          confirm();
          return;
        }
        changePhase('awaitingClick');
        timerRef.current = setTimeout(cancel, SECOND_CLICK_DELAY_MS);
      },
      // A long touch opens the menu of the browser
      onContextMenu: (event: MouseEvent<HTMLButtonElement>) =>
        event.preventDefault(),
    },
  };
};
