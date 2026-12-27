'use client';

import { cn } from '@utils/cn';
import {
  type FC,
  type ReactNode,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { Container } from '../Container';
import { type PopoverPanelXAlign, positionPanel } from './panel';
import type { PopoverYAlign } from './static';

/** Delay before the hint shows, so a passing pointer does not flash it. */
const OPEN_DELAY_MS = 300;

export type PopoverHintProps = {
  /** Content shown on hover or focus; none shows nothing. */
  hint?: ReactNode;
  /** Element the hint describes, usually an icon button. */
  children: ReactNode;
  /** Preferred horizontal alignment, flipped when the viewport is too narrow */
  xAlign?: PopoverPanelXAlign | `${PopoverPanelXAlign}`;
  /** Preferred vertical side, flipped when the viewport is too short */
  yAlign?: PopoverYAlign | `${PopoverYAlign}`;
  /** Class of the wrapper of `children`. */
  className?: string;
  /** Class of the hint panel. */
  panelClassName?: string;
};

/**
 * Hover and focus hint, in place of a native `title`.
 *
 * Unlike `Popover.Detail`, the hint is a native `popover` in the top layer:
 * it escapes the `overflow` clipping of scroll areas (tables, grids) and
 * sticky stacking contexts. It is placed next to its trigger, on the side
 * with room, and closes on leave, blur, Escape or scroll.
 */
export const PopoverHint: FC<PopoverHintProps> = ({
  hint,
  children,
  xAlign = 'start',
  yAlign = 'below',
  className,
  panelClassName,
}) => {
  const hintId = useId();
  const triggerRef = useRef<HTMLSpanElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const openTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const hide = () => {
    if (openTimeoutRef.current) clearTimeout(openTimeoutRef.current);
    openTimeoutRef.current = null;

    const panelElement = panelRef.current;
    if (panelElement?.matches(':popover-open')) panelElement.hidePopover();
  };

  // The panel mounts on the first hover only, so a grid of hints stays light
  const [isMounted, setIsMounted] = useState(false);
  const [openRequest, setOpenRequest] = useState(0);

  const hasHint =
    hint !== undefined && hint !== null && hint !== false && hint !== '';

  const show = () => {
    if (!hasHint || openTimeoutRef.current) return;

    openTimeoutRef.current = setTimeout(() => {
      openTimeoutRef.current = null;
      setIsMounted(true);
      setOpenRequest((previous) => previous + 1);
    }, OPEN_DELAY_MS);
  };

  useLayoutEffect(() => {
    const panelElement = panelRef.current;
    const triggerElement = triggerRef.current;

    if (openRequest === 0 || !panelElement || !triggerElement) return;
    if (!panelElement.matches(':popover-open')) panelElement.showPopover();

    positionPanel(triggerElement, panelElement, xAlign, yAlign);
  }, [openRequest, xAlign, yAlign]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') hide();
    };

    // A scrolled trigger moves away from its hint
    window.addEventListener('scroll', hide, { passive: true, capture: true });
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      hide();
      window.removeEventListener('scroll', hide, true);
      window.removeEventListener('keydown', handleKeyDown);
    };
    // `hide` only reads refs: listening once is enough
  }, []);

  return (
    // oxlint-disable-next-line jsx-a11y/no-static-element-interactions -- the hint follows the hover and focus of the element it wraps
    <span
      ref={triggerRef}
      aria-describedby={isMounted ? hintId : undefined}
      className={cn('group/hint inline-flex', className)}
      onPointerEnter={show}
      onPointerLeave={hide}
      onFocus={show}
      onBlur={hide}
    >
      {children}
      {isMounted && (
        <Container
          ref={panelRef}
          id={hintId}
          role="tooltip"
          popover="manual"
          roundedSize="xl"
          className={cn(
            // Placed against the trigger instead of the middle of the viewport;
            // Container is `flex`, which would override `display: none`.
            'pointer-events-none fixed inset-auto m-0 hidden p-3 text-sm shadow-lg ring-1 shadow-black/10 ring-text/15 [&:popover-open]:flex',
            panelClassName
          )}
        >
          {hint}
        </Container>
      )}
    </span>
  );
};
