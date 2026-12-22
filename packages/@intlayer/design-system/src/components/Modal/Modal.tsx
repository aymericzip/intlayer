'use client';

import { useGetElementOrWindow, useScrollBlockage } from '@hooks/index';
import { cn } from '@utils/cn';
import { cva } from 'class-variance-authority';
import { motion as m } from 'framer-motion';
import { X } from 'lucide-react';
import { type FC, type ReactNode, useId, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Button, type ButtonColor } from '../Button';
import { Container, type ContainerProps } from '../Container';
import { H3 } from '../Headers';
import { ScrollFade } from '../ScrollFade';
import { ModalContext } from './ModalContext';
import { useModalKeyboard } from './useModalKeyboard';

/**
 * Enumeration of available modal sizes
 */
export type ModalSize = 'sm' | 'md' | 'lg' | 'xl' | 'unset';

type ModalProps = {
  children: ReactNode;
  isOpen: boolean;
  onClose?: () => void;
  container?: HTMLElement;
  disableScroll?: boolean;
  hasCloseButton?: boolean;
  /**
   * Color of the close button.
   */
  closeButtonColor?: ButtonColor;
  title?: ReactNode;
  /** Accessible name, needed when the modal has no `title`. */
  'aria-label'?: string;
  /**
   * Lets Enter trigger the submit `FormButton` from anywhere in the modal, and
   * shows the shortcut on it. Turn off for sensitive actions.
   * @default true
   */
  isSubmittedOnEnter?: boolean;
  size?: ModalSize | `${ModalSize}`;
  /**
   * Defines if the modal content area is scrollable. The edges fade out where
   * the content continues.
   */
  isScrollable?: boolean | 'x' | 'y';
} & Partial<
  Pick<
    ContainerProps,
    | 'className'
    | 'transparency'
    | 'border'
    | 'background'
    | 'roundedSize'
    | 'borderColor'
    | 'padding'
    | 'separator'
    | 'gap'
  >
>;

const modalVariants = cva(
  'flex cursor-default flex-col overflow-hidden shadow-sm outline-none',
  {
    variants: {
      size: {
        sm: 'h-auto max-h-[30vh] w-[95vw] max-w-xl',
        md: 'h-auto max-h-[50vh] w-[95vw] max-w-xl',
        lg: 'h-auto max-h-[70vh] w-[95vw] max-w-4xl',
        xl: 'h-auto max-h-[95vh] w-[95vw] max-w-6xl',
        unset: 'h-auto max-h-[95vh] w-[95vw]',
      },
    },
    defaultVariants: {
      size: 'unset',
    },
  }
);

// Mapped from Container/index.tsx to apply internally
const contentPaddingVariants = {
  none: 'p-0',
  sm: 'px-2 py-4',
  md: 'px-4 py-6',
  lg: 'px-6 py-8',
  xl: 'px-8 py-10',
  '2xl': 'px-10 py-12',
};

const MotionModal = m.create(Container);

/**
 * Modal Component
 *
 * A highly customizable modal dialog component with portal rendering, Framer Motion animations,
 * and comprehensive accessibility features. Supports multiple size variants and scroll management.
 *
 * Features:
 * - Portal rendering to any container element (defaults to document.body)
 * - Smooth animations with Framer Motion
 * - Size variants: SM, MD, LG, XL, UNSET with responsive sizing
 * - Optional title and close button
 * - Background scroll prevention
 * - Click-outside-to-close functionality
 * - Full accessibility support with ARIA attributes
 * - Keyboard navigation support (ESC to close)
 * - Extensible styling with Container props
 *
 * @example
 * Basic usage:
 * ```jsx
 * <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
 *   <p>Modal content goes here</p>
 * </Modal>
 * ```
 *
 * @example
 * With title and close button:
 * ```jsx
 * <Modal
 *   isOpen={isOpen}
 *   onClose={onClose}
 *   title="Confirm Action"
 *   hasCloseButton
 *   size="lg"
 * >
 *   <div>
 *     <p>Are you sure you want to continue?</p>
 *     <Button onClick={onConfirm}>Confirm</Button>
 *   </div>
 * </Modal>
 * ```
 *
 * @example
 * Custom container and styling:
 * ```jsx
 * <Modal
 *   isOpen={isOpen}
 *   onClose={onClose}
 *   container={customContainer}
 *   background="card"
 *   padding="lg"
 *   border="default"
 * >
 *   Content with custom styling
 * </Modal>
 * ```
 *
 * Accessibility Notes:
 * - Focus moves to `[data-autofocus]`, else to the first text field of a form,
 *   else to the dialog; it returns to the previous element on close
 * - Tab and Shift+Tab stay inside the modal
 * - Enter triggers the submit `FormButton` once its form is valid
 * - ESC key closes the modal on top
 * - The title, or `aria-label`, names the dialog
 * - Click outside modal closes it
 * - Close button has descriptive label for screen readers
 *
 * @param props - Modal component props
 * @returns JSX element rendered via createPortal
 */
export const Modal: FC<ModalProps> = ({
  children,
  isOpen,
  container,
  onClose,
  hasCloseButton = false,
  closeButtonColor = 'text',
  title,
  size = 'md',
  className,
  isScrollable = false, // Enable the scroll of the content
  disableScroll = true, // Disable the scroll of the background
  padding = 'none', // Extract padding here
  isSubmittedOnEnter = true,
  ...props
}) => {
  const containerElement = useGetElementOrWindow(container);
  const dialogRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const contextValue = useMemo(
    () => ({ isSubmittedOnEnter }),
    [isSubmittedOnEnter]
  );

  useScrollBlockage({ key: 'modal', disableScroll: isOpen && disableScroll });

  useModalKeyboard({
    dialogRef,
    isOpen: isOpen && Boolean(containerElement),
    onClose,
  });

  if (!containerElement) return <></>;

  const hasTitle = Boolean(title);

  // Determine the class for the inner content based on the padding prop
  const contentPaddingClass =
    contentPaddingVariants[
      (padding as keyof typeof contentPaddingVariants) || 'none'
    ];

  // Padding sits inside the scroll area, so it marks the end of the content.
  const paddedContent = (
    <div className={cn('flex size-full flex-1 flex-col', contentPaddingClass)}>
      <ModalContext value={contextValue}>{children}</ModalContext>
    </div>
  );

  return createPortal(
    <m.div
      className="invisible fixed inset-s-0 top-0 z-50 flex size-full cursor-pointer items-center justify-center overflow-hidden bg-background/40 backdrop-blur"
      animate={isOpen ? 'visible' : 'invisible'}
      variants={{
        visible: {
          opacity: 1,
          visibility: 'visible',
          transition: { duration: 0.1, when: 'beforeChildren' },
        },
        invisible: {
          opacity: 0,
          visibility: 'hidden',
          transition: { duration: 0.1, when: 'afterChildren' },
        },
      }}
      onClick={(e) => {
        e.stopPropagation();
        onClose?.();
      }}
      aria-hidden={!isOpen}
    >
      <MotionModal
        onClick={(e) => e.stopPropagation()}
        initial={{ scale: isOpen ? 0.5 : 1 }}
        animate={{ scale: isOpen ? 1 : 0.5 }}
        transition={{ duration: 0.3 }}
        className={modalVariants({ size, className })}
        ref={dialogRef}
        role="dialog"
        aria-modal
        aria-labelledby={hasTitle && !props['aria-label'] ? titleId : undefined}
        tabIndex={-1}
        // Force the outer container to have no padding so scrollbars hit the edge
        padding="none"
        {...props}
      >
        {/* HEADER SECTION */}
        <div
          className={cn(
            'relative flex-none px-4 pt-4',
            hasCloseButton && hasTitle
              ? `flex items-start`
              : hasCloseButton
                ? `flex justify-end`
                : hasTitle
                  ? `items-center`
                  : `hidden`
          )}
        >
          {hasTitle && (
            <H3
              id={titleId}
              className="ms-1 mb-2 flex items-center justify-center text-lg font-bold"
            >
              {title}
            </H3>
          )}
          {hasCloseButton && (
            <Button
              variant="hoverable"
              color={closeButtonColor}
              label="Close modal"
              className="ms-auto"
              onClick={(e) => {
                e.stopPropagation();
                onClose?.();
              }}
              Icon={X}
              size="icon-md"
            />
          )}
        </div>

        {/* CONTENT SECTION - Full width, so scrollbars hit the modal edge */}
        {isScrollable ? (
          <ScrollFade
            orientation={isScrollable === 'x' ? 'horizontal' : 'vertical'}
            className={cn(
              'flex min-h-0 w-full flex-1 flex-col',
              isScrollable === true && 'overflow-auto',
              isScrollable === 'y' && 'overflow-x-hidden',
              isScrollable === 'x' && 'overflow-y-hidden'
            )}
          >
            {paddedContent}
          </ScrollFade>
        ) : (
          <div className="flex min-h-0 w-full flex-1 flex-col overflow-visible">
            {paddedContent}
          </div>
        )}
      </MotionModal>
    </m.div>,
    containerElement
  );
};
