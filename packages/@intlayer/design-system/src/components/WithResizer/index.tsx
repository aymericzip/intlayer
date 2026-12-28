'use client';

import { useIframePointerEventsShield } from '@hooks/useIframePointerEventsShield';
import { cn } from '@utils/cn';
import React, {
  type FC,
  type PropsWithChildren,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';

const HANDLE_DOUBLE_CLICK_ZONE_PX = 16;

/** Width added or removed by one arrow key press. */
const KEYBOARD_STEP_PX = 24;

/**
 * Props for the WithResizer component.
 *
 * Defines the configuration for a resizable container with drag-based width adjustment.
 *
 * @example
 * ```tsx
 * // Basic resizable container
 * <WithResizer initialWidth={300} minWidth={200} maxWidth={600}>
 *   <div className="p-4">Resizable content</div>
 * </WithResizer>
 *
 * // Sidebar with resizing
 * <WithResizer
 *   initialWidth={250}
 *   minWidth={180}
 *   maxWidth={400}
 * >
 *   <nav className="h-full p-4">
 *     <SidebarContent />
 *   </nav>
 * </WithResizer>
 *
 * // Panel with unlimited growth
 * <WithResizer initialWidth={400} minWidth={300}>
 *   <div className="h-full overflow-auto">
 *     <PanelContent />
 *   </div>
 * </WithResizer>
 * ```
 */
type WithResizerProps = {
  /** Initial width of the resizable container in pixels */
  initialWidth: number;
  /** Controlled width in pixels, replacing the internal one when provided */
  width?: number;
  /** Called with the new width each time the user resizes */
  onWidthChange?: (width: number) => void;
  /** Maximum allowed width in pixels (optional, no limit if not specified) */
  maxWidth?: number;
  /** Minimum allowed width in pixels: the container stops shrinking there */
  minWidth?: number;
  /**
   * Position of the resize handle (default: 'right').
   * Logical: 'right' is the inline end, so it mirrors to the left in RTL.
   */
  handlePosition?: 'left' | 'right';
  /**
   * Render a large, always-visible resize handle on the edge of the container.
   * When false (default), only an invisible drag strip is rendered.
   * @default false
   */
  isHandleVisible?: boolean;
  /**
   * Look of the visible handle: 'md' is a filled strip with a grip, 'sm' a
   * thin line that takes less room.
   * @default 'md'
   */
  handleSize?: 'sm' | 'md';
  /** Apply base styles */
  style?: boolean;
  /** Additional className */
  className?: string;
  /** Controlled open/close — true expands to defaultOpenWidth (or last used), false collapses to 0 */
  isOpen?: boolean;
  /** Width to restore when isOpen becomes true and current width is 0 */
  defaultOpenWidth?: number;
  /** Accessible name of the resize handle */
  'aria-label'?: string;
  /** Called when the user starts to resize, by pointer or keyboard */
  onResizeStart?: () => void;
  /** Called once the user stops resizing */
  onResizeEnd?: () => void;
  /**
   * Width in pixels, below `minWidth`, under which a drag collapses the
   * container. Between the two, it stays at `minWidth`.
   * @default minWidth
   */
  collapseWidth?: number;
  /**
   * Makes the container collapsible, by dragging it under `collapseWidth` or
   * double-clicking the handle. Dragging back, or double-clicking again, opens
   * it. The parent applies the state through `isOpen` and `width`.
   */
  onCollapsedChange?: (isCollapsed: boolean) => void;
  /** Extra classes of the invisible drag strip (`isHandleVisible` false) */
  handleClassName?: string;
  /** Extra classes of the content, clipped by default */
  contentClassName?: string;
};

/**
 * WithResizer Component
 *
 * A flexible container component that allows users to dynamically resize its width
 * through mouse or touch drag interactions. Perfect for creating adjustable panels,
 * sidebars, and split-pane layouts.
 *
 * ## Features
 * - **Mouse & Touch Support**: Works with both mouse drag and touch interactions
 * - **Constraint Enforcement**: Respects minimum and maximum width boundaries
 * - **Visual Feedback**: Clear resize handle with hover and active states
 * - **Smooth Interactions**: Passive event listeners for optimal performance
 * - **Accessibility**: ARIA slider role with proper value announcements
 * - **Responsive Design**: Adapts to different screen sizes and containers
 *
 * ## Technical Implementation
 * - **Event Handling**: Uses `useCallback` for optimal performance
 * - **Boundary Calculation**: Real-time width calculation based on mouse/touch position
 * - **State Management**: Tracks resizing state for visual feedback
 * - **Memory Management**: Proper cleanup of global event listeners
 * - **Touch Events**: Full support for mobile touch interactions
 *
 * ## Visual Design
 * - **Resize Handle**: Handle on the inline-end border (mirrored in RTL)
 * - **Border Indicator**: Visual border showing resizable edge
 * - **State Feedback**: Different colors for normal, hover, and active states
 * - **Dark Mode**: Full support with appropriate color scheme
 * - **Smooth Transitions**: CSS transitions for visual polish
 *
 * ## Use Cases
 * - **Application Sidebars**: Collapsible navigation and tool panels
 * - **Content Panels**: Adjustable content areas in complex layouts
 * - **Split Panes**: Dividing screen space between multiple content areas
 * - **Inspector Panels**: Debugging tools and property inspectors
 * - **File Explorers**: Tree views with adjustable column widths
 * - **Dashboard Widgets**: Customizable widget sizes for dashboards
 *
 * ## Accessibility Features
 * - **ARIA Slider**: Proper slider role for screen readers
 * - **Value Announcements**: Current, minimum, and maximum values announced
 * - **Keyboard**: The handle takes the focus; arrows, Home and End resize
 * - **Clear Affordances**: Visual indicators for interactive elements
 *
 * @example
 * ```tsx
 * // Application sidebar with resizing
 * const [sidebarWidth, setSidebarWidth] = useState(250);
 *
 * <div className="flex h-screen">
 *   <WithResizer
 *     initialWidth={sidebarWidth}
 *     minWidth={200}
 *     maxWidth={400}
 *   >
 *     <aside className="h-full bg-gray-100 p-4">
 *       <nav>
 *         <NavItems />
 *       </nav>
 *     </aside>
 *   </WithResizer>
 *
 *   <main className="flex-1 p-6">
 *     <MainContent />
 *   </main>
 * </div>
 *
 * // Developer tools panel
 * <WithResizer
 *   initialWidth={350}
 *   minWidth={250}
 *   maxWidth={600}
 * >
 *   <div className="h-full flex flex-col">
 *     <div className="flex-1 overflow-auto p-4">
 *       <InspectorContent />
 *     </div>
 *     <div className="border-t p-2">
 *       <Controls />
 *     </div>
 *   </div>
 * </WithResizer>
 *
 * // Multi-column layout
 * <div className="flex h-full">
 *   <WithResizer initialWidth={300} minWidth={200} maxWidth={500}>
 *     <FileExplorer />
 *   </WithResizer>
 *
 *   <WithResizer initialWidth={400} minWidth={300}>
 *     <CodeEditor />
 *   </WithResizer>
 *
 *   <div className="flex-1 min-w-0">
 *     <OutputPanel />
 *   </div>
 * </div>
 * ```
 *
 * ## Performance Considerations
 * - Uses passive event listeners to prevent scroll blocking
 * - Optimized with `useCallback` to prevent unnecessary re-renders
 * - Efficient boundary calculations using `getBoundingClientRect`
 * - Minimal DOM manipulation for smooth drag interactions
 *
 * ## Browser Support
 * - Modern browsers with support for touch events
 * - Graceful degradation for older browsers
 * - Mobile-first touch interaction handling
 */
export const WithResizer: FC<PropsWithChildren<WithResizerProps>> = ({
  initialWidth,
  width: controlledWidth,
  onWidthChange,
  maxWidth,
  minWidth = 0,
  handlePosition = 'right',
  isHandleVisible = false,
  handleSize = 'md',
  children,
  style = true,
  className,
  isOpen,
  defaultOpenWidth,
  'aria-label': ariaLabel = 'Resizable component',
  onResizeStart,
  onResizeEnd,
  collapseWidth = minWidth,
  onCollapsedChange,
  handleClassName,
  contentClassName,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  /** Last width above the minimum, restored when the panel opens again. */
  const [lastExpandedWidth, setLastExpandedWidth] = useState(initialWidth);
  const openWidth = Math.max(
    lastExpandedWidth > 0
      ? lastExpandedWidth
      : (defaultOpenWidth ?? initialWidth),
    minWidth
  );
  const [internalWidth, setInternalWidth] = useState(
    isOpen ? openWidth : initialWidth
  );
  const [wasOpen, setWasOpen] = useState(isOpen);

  if (wasOpen !== isOpen) {
    setWasOpen(isOpen);
    if (isOpen) setInternalWidth(openWidth);
  }

  const width = controlledWidth ?? (isOpen === false ? 0 : internalWidth);

  if (width > minWidth && width !== lastExpandedWidth) {
    setLastExpandedWidth(width);
  }

  const onWidthChangeRef = useRef(onWidthChange);
  const onResizeEndRef = useRef(onResizeEnd);
  const onCollapsedChangeRef = useRef(onCollapsedChange);

  useEffect(() => {
    onWidthChangeRef.current = onWidthChange;
    onResizeEndRef.current = onResizeEnd;
    onCollapsedChangeRef.current = onCollapsedChange;
  }, [onWidthChange, onResizeEnd, onCollapsedChange]);

  /** Stable, so the window listeners added on drag start can be removed. */
  const setWidth = useCallback((nextWidth: number) => {
    setInternalWidth(nextWidth);
    onWidthChangeRef.current?.(nextWidth);
  }, []);
  const [isResizing, setIsResizing] = useState(false);

  const isCollapsed = isOpen === false;
  /** A collapsed container opens from its handle only when it is collapsible. */
  const isHandleActive = !isCollapsed || onCollapsedChange !== undefined;

  const resizeState = useRef({
    startX: 0,
    startWidth: 0,
    factor: 1,
    isHandleOnPhysicalLeft: false,
    isCollapsed: false,
    /** Width restored when the container opens after collapsing. */
    expandedWidth: 0,
  });

  // Shield against iframes swallowing pointer events while dragging (#524)
  const { disableIframePointerEvents, restoreIframePointerEvents } =
    useIframePointerEventsShield();

  /** Whether the handle renders on the physical left, given the text direction. */
  const getIsHandleOnPhysicalLeft = useCallback(() => {
    const container = containerRef.current;
    const isRightToLeft =
      !!container && getComputedStyle(container).direction === 'rtl';

    return (handlePosition === 'left') !== isRightToLeft;
  }, [handlePosition]);

  // Handler to resize the div
  const resize = useCallback(
    (mouseMoveEvent: MouseEvent | TouchEvent) => {
      if (resizeState.current.startWidth === 0) return;

      let clientX = 0;
      if (mouseMoveEvent instanceof MouseEvent) {
        clientX = mouseMoveEvent.clientX;
      } else if (
        typeof TouchEvent !== 'undefined' &&
        mouseMoveEvent instanceof TouchEvent
      ) {
        clientX = mouseMoveEvent.touches[0]?.clientX ?? clientX;
      }

      const { startX, startWidth, factor, isHandleOnPhysicalLeft } =
        resizeState.current;
      const delta = (clientX - startX) / factor;
      // Invert delta for a left handle (dragging left grows the panel)
      const adjustedDelta = isHandleOnPhysicalLeft ? -delta : delta;
      const newWidth = startWidth + adjustedDelta;

      if (onCollapsedChangeRef.current) {
        const shouldCollapse = newWidth < collapseWidth;

        if (shouldCollapse !== resizeState.current.isCollapsed) {
          resizeState.current.isCollapsed = shouldCollapse;
          onCollapsedChangeRef.current(shouldCollapse);
          if (shouldCollapse) {
            setWidth(resizeState.current.expandedWidth);
            // The widths crossed while dragging are not the one to restore
            setLastExpandedWidth(resizeState.current.expandedWidth);
          }
        }

        if (shouldCollapse) return;
      }

      const constrainedWidth = Math.max(
        Math.min(newWidth, maxWidth ?? Infinity),
        minWidth
      );

      setWidth(constrainedWidth);
    },
    [collapseWidth, maxWidth, minWidth, setWidth]
  );

  // Handler to stop resizing
  const stopResizing = useCallback(() => {
    setIsResizing(false);
    document.body.style.cursor = '';
    document.body.style.userSelect = '';
    restoreIframePointerEvents();
    window.removeEventListener('mousemove', resize);
    window.removeEventListener('mouseup', stopResizing);
    window.removeEventListener('touchmove', resize);
    window.removeEventListener('touchend', stopResizing);
    onResizeEndRef.current?.();
  }, [resize, restoreIframePointerEvents]);

  // Handler to start resizing
  const startResizing = useCallback(
    (
      mouseDownEvent:
        | React.MouseEvent<HTMLDivElement>
        | React.TouchEvent<HTMLDivElement>
    ) => {
      if (!isHandleActive) return;
      mouseDownEvent.preventDefault();
      const container = containerRef.current;

      if (!container) return;

      const { width: rectWidth } = container.getBoundingClientRect();
      const offsetWidth = container.offsetWidth;
      const factor = offsetWidth > 0 ? rectWidth / offsetWidth : 1;

      let clientX = 0;
      if ('touches' in mouseDownEvent) {
        clientX = mouseDownEvent.touches[0]?.clientX ?? clientX;
      } else {
        clientX = mouseDownEvent.clientX;
      }

      resizeState.current = {
        startX: clientX,
        startWidth: offsetWidth,
        factor,
        isHandleOnPhysicalLeft: getIsHandleOnPhysicalLeft(),
        isCollapsed,
        expandedWidth: isCollapsed ? lastExpandedWidth : offsetWidth,
      };

      // A CSS limit may keep the panel narrower than its state: start from there
      setInternalWidth(offsetWidth);
      setIsResizing(true);
      onResizeStart?.();
      document.body.style.cursor = 'ew-resize';
      document.body.style.userSelect = 'none';
      disableIframePointerEvents();

      window.addEventListener('mousemove', resize, { passive: true });
      window.addEventListener('mouseup', stopResizing);
      window.addEventListener('touchmove', resize, { passive: true });
      window.addEventListener('touchend', stopResizing);
    },
    [
      isHandleActive,
      isCollapsed,
      lastExpandedWidth,
      resize,
      stopResizing,
      getIsHandleOnPhysicalLeft,
      disableIframePointerEvents,
      onResizeStart,
    ]
  );

  useEffect(() => {
    return () => {
      restoreIframePointerEvents();
      window.removeEventListener('mousemove', resize);
      window.removeEventListener('mouseup', stopResizing);
      window.removeEventListener('touchmove', resize);
      window.removeEventListener('touchend', stopResizing);
    };
  }, [resize, stopResizing, restoreIframePointerEvents]);

  const handleDoubleClick = useCallback(
    (event: React.MouseEvent<HTMLDivElement>) => {
      const el = containerRef.current;
      if (!el) return;

      const { left, right } = el.getBoundingClientRect();
      const inHandleZone = getIsHandleOnPhysicalLeft()
        ? event.clientX - left <= HANDLE_DOUBLE_CLICK_ZONE_PX
        : right - event.clientX <= HANDLE_DOUBLE_CLICK_ZONE_PX;

      if (!inHandleZone) return;

      event.preventDefault();
      event.stopPropagation();

      if (onCollapsedChange) {
        onCollapsedChange(!isCollapsed);
        return;
      }

      if (width > minWidth) {
        setWidth(minWidth);
        return;
      }

      const target = Math.min(
        Math.max(lastExpandedWidth, minWidth),
        maxWidth ?? Infinity
      );
      setWidth(target);
    },
    [
      getIsHandleOnPhysicalLeft,
      isCollapsed,
      lastExpandedWidth,
      maxWidth,
      minWidth,
      onCollapsedChange,
      setWidth,
      width,
    ]
  );

  /** Arrow keys move the handle, Home and End reach the limits. */
  const resizeWithKeyboard = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const currentWidth = containerRef.current?.offsetWidth;
    if (isOpen === false || currentWidth === undefined) return;

    const step = getIsHandleOnPhysicalLeft()
      ? -KEYBOARD_STEP_PX
      : KEYBOARD_STEP_PX;
    const widthByKey: Record<string, number | undefined> = {
      ArrowRight: currentWidth + step,
      ArrowLeft: currentWidth - step,
      Home: minWidth,
      End: maxWidth,
    };
    const nextWidth = widthByKey[event.key];
    if (nextWidth === undefined) return;

    event.preventDefault();
    onResizeStart?.();
    setWidth(Math.max(Math.min(nextWidth, maxWidth ?? Infinity), minWidth));
    onResizeEnd?.();
  };

  const handleProps = {
    role: 'slider',
    tabIndex: isOpen === false ? -1 : 0,
    'aria-label': ariaLabel,
    'aria-valuemin': minWidth,
    'aria-valuemax': maxWidth,
    'aria-valuenow': width,
    onMouseDown: startResizing,
    onTouchStart: startResizing,
    onDoubleClick: handleDoubleClick,
    onKeyDown: resizeWithKeyboard,
  } as const;

  const isThinHandle = handleSize === 'sm';

  const handle = (
    <div
      {...handleProps}
      className={cn(
        'group relative z-10 flex shrink-0 touch-none items-center justify-center self-stretch transition-colors outline-none',
        isHandleActive ? 'cursor-ew-resize' : 'cursor-default',
        isThinHandle
          ? 'w-3'
          : [
              'w-4 focus-visible:bg-muted',
              handlePosition === 'right' && 'border-s border-border',
              isResizing ? 'bg-muted' : 'bg-card',
            ]
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none rounded-full transition-colors',
          isThinHandle ? 'h-full w-px' : 'h-8 w-0.5',
          isResizing
            ? 'bg-muted-foreground'
            : 'bg-border group-hover:bg-muted-foreground group-focus-visible:bg-muted-foreground'
        )}
      />
    </div>
  );

  return (
    <div
      className={cn(
        'relative size-full max-w-[80%] shrink-0',
        isHandleVisible && 'flex',
        style && (handlePosition === 'right' ? 'border-e-2' : 'border-s-2'),
        style &&
          'border-neutral-200 transition active:border-neutral-400 dark:border-neutral-950 dark:active:border-neutral-600',
        minWidth && `min-w-[${minWidth}px]`,
        maxWidth && `max-w-[${maxWidth}px]`,
        !style && className
      )}
      style={{
        width: `${width}px`,
        transition: isResizing ? 'none' : 'width 200ms ease-in-out',
      }}
      ref={containerRef}
    >
      {isHandleVisible ? (
        <>
          {handlePosition === 'left' ? handle : null}
          <div
            role="presentation"
            className="relative min-w-0 flex-1 cursor-default overflow-hidden"
            onMouseDown={(e) => e.stopPropagation()}
            onTouchStart={(e) => e.stopPropagation()}
          >
            {children}
          </div>
          {handlePosition === 'right' ? handle : null}
        </>
      ) : (
        <>
          {/* oxlint-disable-next-line jsx-a11y/no-static-element-interactions -- This div stops event propagation to prevent content clicks from triggering resize */}
          <div
            role="presentation"
            className={cn(
              'absolute inset-s-0 top-0 size-full cursor-default overflow-hidden',
              contentClassName
            )}
            onMouseDown={(e) => e.stopPropagation()}
            onTouchStart={(e) => e.stopPropagation()}
          >
            {children}
          </div>
          <div
            {...handleProps}
            className={cn(
              'absolute top-0 z-10 h-full w-3 outline-none focus-visible:bg-text/10',
              isHandleActive ? 'cursor-ew-resize' : 'cursor-default',
              handlePosition === 'right' ? 'inset-e-0' : 'inset-s-0',
              handleClassName
            )}
          />
        </>
      )}
    </div>
  );
};
