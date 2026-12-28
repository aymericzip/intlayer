'use client';

import { ChevronLeft, X } from '@components/Icons';
import { useGetElementOrWindow } from '@hooks/index';
import { useDevice } from '@hooks/useDevice';
import { useOpenCloseSound } from '@hooks/useOpenCloseSound';
import { usePersistedStore } from '@hooks/usePersistedStore';
import { useScrollBlockage } from '@hooks/useScrollBlockage';
import {
  type FC,
  type KeyboardEventHandler,
  type MouseEventHandler,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { useIntlayer } from 'react-intlayer';
import { Button } from '../Button';
import { Container } from '../Container';
import { KeyboardShortcut } from '../KeyboardShortcut';
import { MaxWidthSmoother } from '../MaxWidthSmoother/index';
import { Popover } from '../Popover';
import { WithResizer } from '../WithResizer';
import { isElementAtTopAndNotCovered } from './isElementAtTopAndNotCovered';
import { useIsRightDrawerOpen, useRightDrawerActions } from './useRightDrawer';

/** Shared by every drawer, so switching between them keeps the same width. */
const WIDTH_STORAGE_KEY = 'intlayer-right-drawer-width';
const DEFAULT_WIDTH_PX = 400;
const MIN_WIDTH_PX = 320;
/** Share of the viewport a drawer can cover, keeping the page reachable. */
const MAX_WIDTH_RATIO = 0.9;

/**
 * Configuration for the back button functionality in the RightDrawer
 *
 * @interface BackButtonProps
 */
type BackButtonProps = {
  /** Callback function triggered when the back button is clicked */
  onBack: () => void;
  /** Optional custom text for the back buttoDefaults to "Go back" if not provided */
  text?: string;
};

/**
 * Props configuration for the RightDrawer component
 *
 * @interface RightDrawerProps
 */
type RightDrawerProps = {
  /**
   * Title displayed in the drawer header
   */
  title?: ReactNode;

  /**
   * Unique identifier for the drawer instancRequired for store management
   */
  identifier: string;

  /** The content to be displayed inside the drawer */
  children?: ReactNode;

  /**
   * Optional header content displayed below the title
   */
  header?: ReactNode;

  /**
   * Optional footer content pinned to the bottom of the drawer
   */
  footer?: ReactNode;

  /**
   * Whether the drawer should close when clicking outside of it
   * @default true
   */
  closeOnOutsideClick?: boolean;

  /**
   * Configuration for an optional back button in the drawer header
   */
  backButton?: BackButtonProps;

  /**
   * External control for the open statWhen provided, overrides internal store state
   */
  isOpen?: boolean;

  /**
   * Callback function triggered when the drawer is closed
   */
  onClose?: () => void;

  /**
   * Optional container to render the drawer into.
   * If not provided, it will be rendered into the body.
   */
  container?: HTMLElement;
};

export const RightDrawer: FC<RightDrawerProps> = ({
  title,
  identifier,
  children,
  header,
  footer,
  closeOnOutsideClick = true,
  backButton,
  isOpen: isOpenProp,
  onClose,
  container,
}) => {
  const content = useIntlayer('right-drawer');
  const { isMobile } = useDevice('md');
  const panelRef = useRef<HTMLDivElement>(null);
  const childrenContainerRef = useRef<HTMLDivElement>(null);
  const containerElement = useGetElementOrWindow(container);
  const [width, setWidth] = usePersistedStore(
    WIDTH_STORAGE_KEY,
    DEFAULT_WIDTH_PX
  );

  const { open: openDrawer, close: closeDrawer } = useRightDrawerActions();
  const storeIsOpen = useIsRightDrawerOpen(identifier);
  const isOpen = storeIsOpen;

  /**
   * A drawer mounted by its parent in the already-open state is inserted into
   * the DOM at its final width, leaving the transition no previous value to
   * start from: it pops instead of sliding. Painting the closed state for a
   * frame first gives the transition its starting point.
   */
  const [hasEnteredOpen, setHasEnteredOpen] = useState(false);

  if (!isOpen && hasEnteredOpen) setHasEnteredOpen(false);

  useEffect(() => {
    if (!isOpen) return;

    let secondFrame = 0;
    const firstFrame = requestAnimationFrame(() => {
      secondFrame = requestAnimationFrame(() => setHasEnteredOpen(true));
    });

    return () => {
      cancelAnimationFrame(firstFrame);
      cancelAnimationFrame(secondFrame);
    };
  }, [isOpen]);

  const isVisuallyOpen = isOpen && hasEnteredOpen;

  useOpenCloseSound(isOpen);

  useScrollBlockage({
    disableScroll: isOpen,
    key: identifier ? `right_drawer_${identifier}` : 'right_drawer',
  });

  // Handle Click Outside
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      try {
        if (!panelRef.current) return;

        const isClickAble = closeOnOutsideClick;
        const isClickOutside =
          event.target && !panelRef.current.contains(event.target as Node);
        const isAtTopAndVisible = isElementAtTopAndNotCovered(panelRef.current);

        if (
          (isClickAble && isClickOutside && isAtTopAndVisible) ||
          !event.target
        ) {
          closeDrawer(identifier);
          onClose?.();
        }
      } catch (_e) {
        closeDrawer(identifier);
        onClose?.();
      }
    };

    window.addEventListener('mousedown', handleClickOutside);
    return () => window.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, closeDrawer, onClose, closeOnOutsideClick, identifier]);

  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (isOpenProp === undefined) return;
    if (isOpenProp === storeIsOpen) return;

    if (isOpenProp) {
      openDrawer(identifier);
    } else {
      closeDrawer(identifier);
      onCloseRef.current?.();
    }
  }, [isOpenProp, storeIsOpen, identifier, openDrawer, closeDrawer]);

  const handleSpareSpaceClick: MouseEventHandler<HTMLDivElement> = (e) => {
    if (e.target !== e.currentTarget) {
      return;
    }
    if (isMobile) {
      closeDrawer(identifier);
      onClose?.();
    }
  };

  // Handle Keyboard on Spare Space (Linter Fix)
  const handleSpareSpaceKeyDown: KeyboardEventHandler<HTMLDivElement> = (e) => {
    if (e.target !== e.currentTarget) return;

    // Allow closing via Enter or Space if focused on the spare area
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (isMobile) {
        closeDrawer(identifier);
        onClose?.();
      }
    }
  };

  if (!containerElement) return <></>;

  return createPortal(
    <div className="fixed inset-e-0 top-0 z-50 flex h-full justify-end">
      <MaxWidthSmoother isHidden={!isVisuallyOpen} align="right">
        {/* The resize handle must count as inside for outside clicks */}
        <div ref={panelRef} className="h-screen">
          <WithResizer
            initialWidth={DEFAULT_WIDTH_PX}
            width={width}
            onWidthChange={setWidth}
            minWidth={MIN_WIDTH_PX}
            maxWidth={
              typeof window === 'undefined'
                ? undefined
                : Math.round(window.innerWidth * MAX_WIDTH_RATIO)
            }
            handlePosition="left"
            style={false}
            aria-label={content.resizeDrawer.value}
            className="max-w-[90vw] max-md:w-screen! max-md:[&>[role=slider]]:hidden"
          >
            <Container
              className="relative flex h-screen w-full flex-col border-s text-foreground"
              roundedSize="none"
              borderColor="neutral"
            >
              {/* Header */}
              <div className="flex shrink-0 flex-col gap-3 px-6 pt-6">
                <div className="flex justify-between gap-3">
                  <div>
                    {backButton && (
                      <Button
                        variant="hoverable"
                        color="text"
                        label={backButton.text ?? content.goBack.value}
                        onClick={backButton.onBack}
                        Icon={ChevronLeft}
                      >
                        {backButton?.text}
                      </Button>
                    )}
                  </div>
                  <div>
                    <Popover identifier="close-drawer">
                      <Button
                        variant="hoverable"
                        color="text"
                        label="Close"
                        className="ms-auto"
                        onClick={() => {
                          closeDrawer(identifier);
                          onClose?.();
                        }}
                        Icon={X}
                        size="icon-md"
                      />

                      <Popover.Detail identifier="close-drawer">
                        <div className="flex items-center gap-2 p-2">
                          <span className="text-xs whitespace-nowrap text-muted-foreground">
                            {content.closeDrawer}
                          </span>
                          <KeyboardShortcut
                            shortcut="Escape"
                            size="sm"
                            onTriggered={() => {
                              closeDrawer(identifier);
                              onClose?.();
                            }}
                          />
                        </div>
                      </Popover.Detail>
                    </Popover>
                  </div>
                </div>
                {title && (
                  <h2 className="flex items-center justify-center text-lg font-bold">
                    {title}
                  </h2>
                )}
                {header}
              </div>

              {/* Body */}
              <div className="flex min-h-0 flex-1 flex-col overflow-y-auto p-2">
                {/* oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- This div is used to handle the spare space click and keydown events */}
                <div
                  className="flex flex-1 flex-col outline-none"
                  onClick={handleSpareSpaceClick}
                  onKeyDown={handleSpareSpaceKeyDown}
                  ref={childrenContainerRef}
                  role="button" // Semantically acts as a button area
                  tabIndex={0} // Makes it focusable to receive key events
                >
                  {children}
                </div>
              </div>

              {/* Footer */}
              {footer && <div className="shrink-0">{footer}</div>}
            </Container>
          </WithResizer>
        </div>
      </MaxWidthSmoother>
    </div>,
    containerElement
  );
};
