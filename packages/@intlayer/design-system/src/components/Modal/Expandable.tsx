'use client';

import { MoveDiagonal, X } from '@components/Icons';
import { useOpenCloseSound, useScrollBlockage } from '@hooks/index';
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
import { useIntlayer } from 'react-intlayer';
import { Button, type ButtonProps } from '../Button';
import { useModalKeyboard } from './useModalKeyboard';

const OPENING_DURATION_MS = 200;

export type ExpandableState = {
  isExpanded: boolean;
  expand: () => void;
  collapse: () => void;
};

type ExpandableProps = {
  children: (state: ExpandableState) => ReactNode;
  /** Accessible name of the dialog. */
  label: string;
  title?: ReactNode;
  /** Classes of the place the content takes in the page. */
  className?: string;
  /** Classes of the dialog, once expanded. */
  panelClassName?: string;
  onExpandedChange?: (isExpanded: boolean) => void;
};

/**
 * Enlarges its content in a modal without moving it in the DOM: the element is
 * shown in the browser's top layer from where it stands. An embed keeps
 * playing and a request keeps streaming, as there is only one instance.
 */
export const Expandable: FC<ExpandableProps> = ({
  children,
  label,
  title,
  className,
  panelClassName,
  onExpandedChange,
}) => {
  const { closeLabel } = useIntlayer('expandable');
  const blockageKey = useId();
  const placeRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  /** Height left in the page by the expanded content, `null` if collapsed. */
  const [reservedHeight, setReservedHeight] = useState<number | null>(null);
  const isExpanded = reservedHeight !== null;

  const expand = () => {
    setReservedHeight(placeRef.current?.offsetHeight ?? 0);
    onExpandedChange?.(true);
  };

  const collapse = () => {
    setReservedHeight(null);
    onExpandedChange?.(false);
  };

  // Before `useModalKeyboard`: a hidden popover would refuse the focus
  useLayoutEffect(() => {
    const overlay = overlayRef.current;
    // Older browsers: the fixed overlay does without the top layer
    if (!isExpanded || !overlay?.showPopover) return;

    overlay.setAttribute('popover', 'manual');
    overlay.showPopover();

    return () => {
      // Without the attribute, the browser takes it out of the top layer
      overlay.removeAttribute('popover');
    };
  }, [isExpanded]);

  useOpenCloseSound(isExpanded);

  useModalKeyboard({
    dialogRef: panelRef,
    isOpen: isExpanded,
    onClose: collapse,
  });

  useScrollBlockage({
    key: `expandable-${blockageKey}`,
    disableScroll: isExpanded,
  });

  useEffect(() => {
    const isMotionReduced = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (!isExpanded || isMotionReduced) return;

    panelRef.current?.animate?.(
      [{ opacity: 0, transform: 'scale(0.95)' }, {}],
      { duration: OPENING_DURATION_MS, easing: 'ease-out' }
    );
  }, [isExpanded]);

  return (
    <div
      ref={placeRef}
      className={className}
      style={isExpanded ? { minHeight: reservedHeight } : undefined}
    >
      {/* oxlint-disable-next-line jsx-a11y/no-static-element-interactions, jsx-a11y/click-events-have-key-events -- backdrop: Escape closes it from the keyboard */}
      <div
        ref={overlayRef}
        className={
          isExpanded
            ? 'fixed inset-0 z-50 m-0 flex size-full max-h-none max-w-none items-center justify-center overflow-hidden border-0 bg-background/40 p-3 text-inherit backdrop-blur sm:p-6'
            : 'contents'
        }
        onClick={
          isExpanded
            ? ({ target, currentTarget }) => {
                if (target === currentTarget) collapse();
              }
            : undefined
        }
      >
        <div
          ref={panelRef}
          {...(isExpanded && {
            role: 'dialog',
            'aria-modal': true,
            'aria-label': label,
            tabIndex: -1,
          })}
          className={
            isExpanded
              ? cn(
                  'flex max-h-full w-full max-w-7xl flex-col overflow-hidden rounded-2xl border bg-background text-start shadow-sm outline-none [corner-shape:squircle] supports-[corner-shape:squircle]:rounded-3xl',
                  panelClassName
                )
              : 'contents'
          }
        >
          {isExpanded && (
            <div className="flex shrink-0 items-center gap-3 px-4 pt-3 pb-1">
              {title && (
                <p className="min-w-0 truncate text-lg font-semibold text-text">
                  {title}
                </p>
              )}
              <Button
                variant="hoverable"
                color="text"
                size="icon-md"
                label={closeLabel.value}
                Icon={X}
                onClick={collapse}
                className="ms-auto"
              />
            </div>
          )}
          {children({ isExpanded, expand, collapse })}
        </div>
      </div>
    </div>
  );
};

type EnlargeButtonProps = Partial<ButtonProps> & {
  /** Hides it once expanded: still mounted, it gets the focus back. */
  isHidden?: boolean;
};

/** Icon button opening an `Expandable`. */
export const EnlargeButton: FC<EnlargeButtonProps> = ({
  isHidden,
  className,
  ...props
}) => {
  const { enlargeLabel } = useIntlayer('expandable');

  return (
    <Button
      variant="hoverable"
      size="icon-md"
      label={enlargeLabel.value}
      Icon={MoveDiagonal}
      className={cn(className, isHidden && 'hidden!')}
      {...props}
    />
  );
};
