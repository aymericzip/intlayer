'use client';

import { Button, type ButtonProps } from '@components/Button';
import type { IconComponent } from '@components/Icons';
import { EnterShortcutIcon } from '@components/KeyboardShortcut';
import { useModalContext } from '@components/Modal/ModalContext';
import { SUBMIT_ON_ENTER_ATTRIBUTE } from '@components/Modal/useModalKeyboard';
import { useMagneticEffect } from '@hooks/useMagneticEffect';
import { cn } from '@utils/cn';
import { composeRefs } from '@utils/composeRefs';
import { type FC, type ReactNode, useId } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useLongPress } from './useLongPress';

const DEFAULT_DURATION_MS = 1000;
const DRAIN_DURATION_MS = 200;

export type LongPressButtonProps = Omit<
  ButtonProps,
  'color' | 'variant' | 'type' | 'onClick' | 'Icon' | 'IconRight' | 'children'
> & {
  label: string;
  children: ReactNode;
  Icon?: IconComponent;
  /** Called once the button was held long enough, then released. */
  onLongPress: () => void;
  /** Time to hold the button. */
  durationMs?: number;
  /** Keeps the instruction for screen readers only. */
  isHintHidden?: boolean;
};

/**
 * Button of a deletion: held, it fills with red, and releasing it once full
 * confirms. Releasing early, or outside of the button, cancels.
 *
 * In a `<Modal>`, holding Enter anywhere fills it. The instruction is a sibling
 * of the button, on its own line under a wrapping row such as `ModalActions`.
 */
export const LongPressButton: FC<LongPressButtonProps> = ({
  label,
  children,
  Icon,
  onLongPress,
  durationMs = DEFAULT_DURATION_MS,
  isHintHidden = false,
  isLoading = false,
  disabled = false,
  className,
  ref,
  ...props
}) => {
  const { hold, release, pressAgain } = useIntlayer('long-press-button');
  const modal = useModalContext();
  const hintId = useId();
  const isDisabled = Boolean(disabled) || isLoading;
  const { phase, longPressProps } = useLongPress({
    onLongPress,
    durationMs,
    isDisabled,
  });

  const magneticRef = useMagneticEffect<HTMLButtonElement>({
    isEnabled: !isDisabled,
  });

  const isFilling = phase !== 'idle';
  const isEnterHandled = Boolean(modal?.isSubmittedOnEnter) && !isDisabled;

  const content = (
    <span className="inline-flex items-center justify-center gap-2">
      {Icon && <Icon className="size-4 shrink-0" aria-hidden="true" />}
      <span className="truncate">{children}</span>
      {isEnterHandled && <EnterShortcutIcon />}
    </span>
  );

  const hints = {
    idle: hold,
    pressing: hold,
    complete: release,
    awaitingClick: pressAgain,
  };

  return (
    <>
      <Button
        {...props}
        {...longPressProps}
        {...(isEnterHandled && {
          'aria-keyshortcuts': 'Enter',
          [SUBMIT_ON_ENTER_ATTRIBUTE]: 'hold',
        })}
        ref={composeRefs(magneticRef, ref)}
        type="button"
        variant="outline"
        color="error"
        label={label}
        isLoading={isLoading}
        disabled={disabled}
        aria-describedby={hintId}
        data-phase={phase}
        className={cn(
          'relative touch-none overflow-hidden select-none [-webkit-touch-callout:none]',
          className
        )}
      >
        {content}
        {/* Same content in white over red, so the text stays readable at the
            edge of the filling. The motion is kept with reduced motion: it is
            the progress of the action. */}
        <span
          aria-hidden="true"
          data-testid="long-press-fill"
          className={cn(
            'pointer-events-none absolute -inset-0.5 flex items-center justify-center bg-linear-to-r from-red-500 to-red-700 text-white transition-[clip-path] ease-linear rtl:bg-linear-to-l',
            isFilling
              ? '[clip-path:inset(0)]'
              : '[clip-path:inset(0_100%_0_0)] rtl:[clip-path:inset(0_0_0_100%)]'
          )}
          style={{
            transitionDuration: `${phase === 'pressing' ? durationMs : DRAIN_DURATION_MS}ms`,
          }}
        >
          {content}
        </span>
      </Button>
      <span
        id={hintId}
        aria-live="polite"
        className={
          isHintHidden
            ? 'sr-only'
            : // A line of its own, so its length never wraps the buttons. On a
              // phone the row is a reversed column: it sits above the button.
              'order-last basis-full text-end text-xs text-neutral max-sm:basis-auto max-sm:text-center'
        }
      >
        {hints[phase]}
      </span>
    </>
  );
};
