'use client';

import { useGetElementOrWindow, useScrollBlockage } from '@hooks/index';
import { cn } from '@utils/cn';
import { cva } from 'class-variance-authority';
import { motion as m, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';
import {
  type FC,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
} from 'react';
import { createPortal } from 'react-dom';
import { useIntlayer } from 'react-intlayer';
import { Button, type ButtonColor } from '../Button';
import { Container, type ContainerProps } from '../Container';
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
  /** Defaults to `true` for a modal with a title that can be closed. */
  hasCloseButton?: boolean;
  /**
   * Color of the close button.
   */
  closeButtonColor?: ButtonColor;
  title?: ReactNode;
  /** Short text under the title, read with it by screen readers. */
  description?: ReactNode;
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
   * the content continues. Defaults to `y` with a `padding`: a content without
   * one lays itself out, and scrolls where it needs to.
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
  'flex h-auto w-[95vw] cursor-default flex-col overflow-hidden shadow-xl outline-none',
  {
    variants: {
      size: {
        sm: 'max-h-[85dvh] max-w-md',
        md: 'max-h-[85dvh] max-w-xl',
        lg: 'max-h-[85dvh] max-w-4xl',
        xl: 'max-h-[95dvh] max-w-6xl',
        unset: 'max-h-[95dvh]',
      },
    },
    defaultVariants: {
      size: 'unset',
    },
  }
);

/** The header follows the side padding of the content. */
const headerPaddingVariants: Record<string, string> = {
  sm: 'px-4 pt-4',
  lg: 'px-8 pt-7',
  xl: 'px-10 pt-8',
  '2xl': 'px-12 pt-10',
};

/** The variables let `ModalActions` cover the padding when it sticks. */
const contentPaddingVariants: Record<string, string> = {
  none: 'p-0',
  sm: '[--modal-padding-block-end:--spacing(3)] [--modal-padding-inline:--spacing(3)] p-3',
  md: '[--modal-padding-block-end:--spacing(6)] [--modal-padding-inline:--spacing(6)] px-6 pt-4 pb-6',
  lg: '[--modal-padding-block-end:--spacing(8)] [--modal-padding-inline:--spacing(8)] px-8 pt-5 pb-8',
  xl: '[--modal-padding-block-end:--spacing(10)] [--modal-padding-inline:--spacing(10)] px-10 pt-6 pb-10',
  '2xl':
    '[--modal-padding-block-end:--spacing(12)] [--modal-padding-inline:--spacing(12)] px-12 pt-8 pb-12',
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
 * Form with the shared row of actions (see `ConfirmModal` for confirmations):
 * ```jsx
 * <Modal
 *   isOpen={isOpen}
 *   onClose={onClose}
 *   title="Rename the project"
 *   description="The new name is visible to every member."
 *   padding="md"
 * >
 *   <Form form={form} onSubmitSuccess={onRename}>
 *     <FormInput name="name" label="Name" />
 *     <ModalActions>
 *       <FormButton type="submit" label="Save">Save</FormButton>
 *     </ModalActions>
 *   </Form>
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
  title,
  description,
  hasCloseButton = Boolean(title && onClose),
  closeButtonColor = 'text',
  size = 'md',
  className,
  disableScroll = true, // Disable the scroll of the background
  padding = 'none', // Extract padding here
  isScrollable = padding !== 'none' && 'y', // Enable the scroll of the content
  isSubmittedOnEnter = true,
  border = true,
  borderColor = 'neutral',
  roundedSize = '3xl',
  transparency = 'none',
  ...props
}) => {
  const { close } = useIntlayer('modal');
  const isMotionReduced = useReducedMotion();
  const containerElement = useGetElementOrWindow(container);
  const dialogRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  const onCloseRef = useRef(onClose);
  const isClosable = Boolean(onClose);
  const isScrolledVertically = isScrollable === true || isScrollable === 'y';
  const contextValue = useMemo(
    () => ({
      isSubmittedOnEnter,
      isScrollable: isScrolledVertically,
      // Stable, so an inline `onClose` does not render the content again
      onClose: isClosable ? () => onCloseRef.current?.() : undefined,
    }),
    [isSubmittedOnEnter, isScrolledVertically, isClosable]
  );

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useScrollBlockage({
    // One key per modal: closing the one on top keeps the page blocked
    key: `modal-${titleId}`,
    disableScroll: isOpen && disableScroll,
  });

  useModalKeyboard({
    dialogRef,
    isOpen: isOpen && Boolean(containerElement),
    onClose,
  });

  if (!containerElement) return <></>;

  const hasTitle = Boolean(title);

  const hasDescription = Boolean(description);
  const hasHeader = hasTitle || hasDescription || hasCloseButton;
  const paddingSize = padding ?? 'none';

  // Padding sits inside the scroll area, so it marks the end of the content.
  const paddedContent = (
    <div
      className={cn(
        'flex w-full flex-col',
        // A scrolled content keeps its height, and so its bottom padding
        isScrollable ? 'flex-[1_0_auto]' : 'h-full flex-1',
        contentPaddingVariants[paddingSize],
        // Without a header, the content needs the same space on top
        !hasHeader && paddingSize === 'md' && 'pt-6'
      )}
    >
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
        initial={{ scale: isOpen && !isMotionReduced ? 0.96 : 1 }}
        animate={{ scale: isOpen || isMotionReduced ? 1 : 0.96 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        className={modalVariants({ size, className })}
        ref={dialogRef}
        role="dialog"
        aria-modal
        aria-labelledby={hasTitle && !props['aria-label'] ? titleId : undefined}
        aria-describedby={hasDescription ? descriptionId : undefined}
        tabIndex={-1}
        border={border}
        borderColor={borderColor}
        roundedSize={roundedSize}
        transparency={transparency}
        // Force the outer container to have no padding so scrollbars hit the edge
        padding="none"
        {...props}
      >
        {/* HEADER SECTION */}
        {hasHeader && (
          <div
            className={cn(
              'flex flex-none items-start gap-4',
              headerPaddingVariants[paddingSize] ?? 'px-6 pt-5'
            )}
          >
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              {hasTitle && (
                <h2
                  id={titleId}
                  className="text-xl font-medium text-balance wrap-break-word text-text"
                >
                  {title}
                </h2>
              )}
              {hasDescription && (
                <div id={descriptionId} className="text-sm text-neutral">
                  {description}
                </div>
              )}
            </div>
            {hasCloseButton && (
              <Button
                variant="hoverable"
                color={closeButtonColor}
                label={close.value}
                className="-me-1.5 shrink-0"
                onClick={(e) => {
                  e.stopPropagation();
                  onClose?.();
                }}
                Icon={X}
                size="icon-md"
              />
            )}
          </div>
        )}

        {/* CONTENT SECTION - Full width, so scrollbars hit the modal edge */}
        {isScrollable ? (
          <ScrollFade
            orientation={isScrollable === 'x' ? 'horizontal' : 'vertical'}
            className={cn(
              'flex min-h-0 w-full flex-1 flex-col',
              // The actions stay in view: they fade the content themselves,
              // and a focused field is scrolled above them
              'has-data-modal-actions:scroll-pb-28 has-data-modal-actions:[--scroll-fade-end:0px]!',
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
