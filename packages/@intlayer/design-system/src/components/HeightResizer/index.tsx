'use client';

import { useIframePointerEventsShield } from '@hooks/useIframePointerEventsShield';
import { cn } from '@utils/cn';
import type React from 'react';
import {
  type DetailedHTMLProps,
  type FC,
  type HTMLAttributes,
  type PropsWithChildren,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';

/** Height added or removed by one press of an arrow key. */
const KEYBOARD_STEP_PX = 24;

/**
 * Props for the HeightResizer component
 *
 * @interface HeightResizerProps
 */
type HeightResizerProps = {
  /**
   * Initial height in pixels for the resizable container
   * Sets the default size when the component first loads
   * @example 200
   */
  initialHeight: number;

  /**
   * Maximum height in pixels that the user can resize to (optional)
   * When undefined, no maximum limit is enforced
   * @example 500
   */
  maxHeight?: number;

  /**
   * Minimum height in pixels that the user can resize to (optional)
   * Prevents the container from being resized below this threshold
   * @default 0
   * @example 50
   */
  minHeight?: number;
  /**
   * Disable the resizer. When true, it behaves as a normal static container without drag handle or resizing capability.
   * @default false
   */
  isDisabled?: boolean;
  /**
   * Called whenever the user changes the height, by dragging or double-clicking the handle
   */
  onHeightChange?: (height: number) => void;
} & DetailedHTMLProps<HTMLAttributes<HTMLDivElement>, HTMLDivElement>;

/**
 * HeightResizer Component
 *
 * A resizable container component that allows users to dynamically adjust the height
 * by dragging a visual handle at the top. Provides smooth resizing with optional
 * minimum and maximum height constraints.
 *
 * ## Key Features
 * - **Interactive Resizing**: Drag handle to resize container vertically
 * - **Touch Support**: Full support for touch devices and mobile interactions
 * - **Height Constraints**: Optional minimum and maximum height limits
 * - **Visual Feedback**: Handle with hover and active states for clear interaction
 * - **Accessibility**: ARIA slider role with value announcements for screen readers
 * - **Smooth Animation**: CSS transitions for polished user experience
 *
 * ## Use Cases
 * - Code editors with resizable panels
 * - Chat interfaces with adjustable message areas
 * - Dashboard widgets with user-customizable sizes
 * - Documentation viewers with resizable content panes
 * - Settings panels with expandable sections
 *
 * ## Interaction Model
 * The component uses a drag interaction model where users click and drag the visual
 * handle (rounded bar) at the top of the container. The resize calculation is based
 * on the difference between the current cursor position and the container's top edge.
 *
 * ## Accessibility Features
 * - **ARIA Slider**: Proper slider role for assistive technologies
 * - **Value Announcements**: Current, min, and max values announced to screen readers
 * - **Keyboard Navigation**: The focused handle moves with the up and down arrows
 * - **Visual Indicators**: Clear visual handle for drag interaction
 *
 * @component
 * @example
 * ```tsx
 * // Basic usage
 * <HeightResizer initialHeight={200}>
 *   <div>Your resizable content here</div>
 * </HeightResizer>
 *
 * // With height constraints
 * <HeightResizer
 *   initialHeight={300}
 *   minHeight={100}
 *   maxHeight={600}
 * >
 *   <div>Content with size limits</div>
 * </HeightResizer>
 *
 * // In a code editor context
 * <HeightResizer
 *   initialHeight={400}
 *   minHeight={150}
 *   className="border rounded-lg"
 * >
 *   <CodeEditor />
 * </HeightResizer>
 * ```
 *
 * @param props - HeightResizer component props
 * @param props.initialHeight - Starting height in pixels
 * @param props.minHeight - Optional minimum height constraint
 * @param props.maxHeight - Optional maximum height constraint
 * @param props.children - Content to display in the resizable container
 * @param props.className - Additional CSS classes for styling
 * @returns Interactive resizable container component
 */
export const HeightResizer: FC<PropsWithChildren<HeightResizerProps>> = ({
  initialHeight,
  maxHeight,
  minHeight = 0,
  isDisabled = false,
  onHeightChange,
  children,
  className,
  ...props
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(initialHeight);
  const [isResizing, setIsResizing] = useState(false);
  const lastExpandedHeightRef = useRef(initialHeight);

  // Shield against iframes swallowing pointer events while dragging (#524)
  const { disableIframePointerEvents, restoreIframePointerEvents } =
    useIframePointerEventsShield();

  /**
   * Handler to initiate the resizing process
   * Prevents default browser behavior and sets the resizing state
   *
   * @param mouseDownEvent - Mouse or touch event from the drag handle
   */
  const startResizing = useCallback(
    (
      mouseDownEvent:
        | React.MouseEvent<HTMLDivElement>
        | React.TouchEvent<HTMLDivElement>
    ) => {
      if (isDisabled) return;
      setIsResizing(true);
      mouseDownEvent.preventDefault();
      disableIframePointerEvents();
    },
    [isDisabled, disableIframePointerEvents]
  );

  /**
   * Handler to stop the resizing process
   * Resets the resizing state when user releases the drag handle
   */
  const stopResizing = useCallback(() => {
    setIsResizing(false);
    restoreIframePointerEvents();
  }, [restoreIframePointerEvents]);

  /**
   * Core resize logic that calculates new height based on cursor position
   * Handles both mouse and touch events with boundary checking
   *
   * @param mouseMoveEvent - Mouse or touch move event during drag
   */
  const resize = useCallback(
    (mouseMoveEvent: MouseEvent | TouchEvent) => {
      const container = containerRef.current;
      if (isResizing && container) {
        const { height: containerHeight, top: containerTop } =
          container.getBoundingClientRect();

        let clientY = 0;
        if (mouseMoveEvent instanceof MouseEvent) {
          clientY = mouseMoveEvent.clientY;
        } else if (mouseMoveEvent instanceof TouchEvent) {
          clientY = mouseMoveEvent.touches[0]?.clientY ?? clientY;
        }

        const resizeDifference = clientY - containerTop;
        const newHeight = containerHeight - resizeDifference;

        // Apply height constraints
        let correctedHeight = Math.max(newHeight, minHeight);
        if (maxHeight !== undefined) {
          correctedHeight = Math.min(correctedHeight, maxHeight);
        }

        setHeight(correctedHeight);
        onHeightChange?.(correctedHeight);
      }
    },
    [isResizing, minHeight, maxHeight, onHeightChange]
  );

  /**
   * Effect to manage global event listeners for resize interactions
   * Handles both mouse and touch events with proper cleanup
   */
  useEffect(() => {
    if (isDisabled) return;

    window.addEventListener('mousemove', resize, { passive: true });
    window.addEventListener('mouseup', stopResizing);
    window.addEventListener('touchmove', resize, { passive: true });
    window.addEventListener('touchend', stopResizing);

    return () => {
      window.removeEventListener('mousemove', resize);
      window.removeEventListener('mouseup', stopResizing);
      window.removeEventListener('touchmove', resize);
      window.removeEventListener('touchend', stopResizing);
    };
  }, [resize, stopResizing, isDisabled]);

  // Unmount-only: release the iframe shield if the component unmounts mid-drag.
  // (This must not live in the listener effect above — that effect re-runs
  // when the drag starts, and its cleanup would restore the shield instantly.)
  useEffect(() => {
    return () => restoreIframePointerEvents();
  }, [restoreIframePointerEvents]);

  useEffect(() => {
    if (height > minHeight) {
      lastExpandedHeightRef.current = height;
    }
  }, [height, minHeight]);

  const handleDoubleClick = useCallback(
    (event: React.MouseEvent<HTMLDivElement>) => {
      event.preventDefault();
      event.stopPropagation();

      if (height > minHeight) {
        setHeight(minHeight);
        onHeightChange?.(minHeight);
        return;
      }

      const capped =
        maxHeight !== undefined
          ? Math.min(lastExpandedHeightRef.current, maxHeight)
          : lastExpandedHeightRef.current;
      const expandedHeight = Math.max(capped, minHeight);
      setHeight(expandedHeight);
      onHeightChange?.(expandedHeight);
    },
    [height, maxHeight, minHeight, onHeightChange]
  );

  /** Moves the handle with the arrow keys, as expected from a slider. */
  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;

    event.preventDefault();

    const step = event.key === 'ArrowUp' ? KEYBOARD_STEP_PX : -KEYBOARD_STEP_PX;
    const nextHeight = Math.min(
      Math.max(height + step, minHeight),
      maxHeight ?? Number.POSITIVE_INFINITY
    );

    setHeight(nextHeight);
    onHeightChange?.(nextHeight);
  };

  return (
    <div
      className={cn(
        'relative h-full w-full border-dashed transition',
        !isDisabled && 'max-h-[80%] border-t',
        className
      )}
      style={{
        height: isDisabled ? '100%' : `${height}px`,
        maxHeight: isDisabled
          ? '100%'
          : maxHeight
            ? `${maxHeight}px`
            : undefined,
        minHeight: isDisabled ? undefined : `${minHeight}px`,
      }}
      ref={containerRef}
      {...props}
    >
      {!isDisabled && (
        // Only the handle is a slider: assistive technologies ignore whatever
        // a slider contains, which would hide the resized content from them
        <div
          role="slider"
          tabIndex={0}
          aria-orientation="vertical"
          aria-valuemin={minHeight}
          aria-valuemax={maxHeight}
          aria-valuenow={height}
          aria-label="Resizable component - drag the handle to adjust height"
          className="absolute inset-x-0 top-0 z-10 h-6 -translate-y-1/2 cursor-ns-resize touch-none outline-none before:absolute before:top-1/2 before:left-1/2 before:block before:h-1 before:w-10 before:-translate-x-1/2 before:-translate-y-1/2 before:rounded-full before:bg-muted-foreground before:transition before:content-[''] focus-visible:before:ring-4 focus-visible:before:ring-muted-foreground/30 active:before:bg-neutral-400 dark:active:before:bg-neutral-600"
          onMouseDown={startResizing}
          onTouchStart={startResizing}
          onDoubleClick={handleDoubleClick}
          onKeyDown={handleKeyDown}
        />
      )}
      <div className="absolute inset-s-0 top-0 size-full overflow-hidden">
        {children}
      </div>
    </div>
  );
};
