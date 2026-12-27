import { cn } from '@utils/cn';
import {
  type ButtonHTMLAttributes,
  type ComponentProps,
  createContext,
  type DetailedHTMLProps,
  type FC,
  type HTMLAttributes,
  useContext,
  useId,
} from 'react';
import { Container } from '../Container';

/**
 * Name the trigger shares with its own `Detail` so both derive the same ids.
 *
 * The `identifier` prop names a *kind* of popover ("copy", "history"), and the
 * same kind legitimately appears many times on one page — a documentation page
 * renders one copy popover per code block. Deriving the ids from the identifier
 * alone made every one of them share them, which is invalid HTML and leaves
 * `aria-labelledby` pointing at whichever element the browser matched first.
 */
const PopoverNameContext = createContext<string | null>(null);

/** Ids of a popover pair, unique to the instance that rendered it. */
export const usePopoverIds = (identifier: string) => {
  const name = useContext(PopoverNameContext) ?? identifier;

  return {
    triggerId: `unrollable-panel-button-${name}`,
    panelId: `unrollable-panel-${name}`,
  };
};

/**
 * Props for the main Popover component
 * Extends HTMLDivElement attributes for full DOM compatibility
 */
export type PopoverProps = DetailedHTMLProps<
  HTMLAttributes<HTMLDivElement>,
  HTMLDivElement
> & {
  /** Unique identifier linking the trigger to its popover content for accessibility */
  identifier: string;
};

/**
 * Composite type for the Popover component with Detail subcomponent
 * Allows for Popover.Detail usage pattern
 */
export type PopoverType = FC<PopoverProps> & {
  Detail: FC<DetailProps>;
  Trigger: FC<PopoverTriggerProps>;
};

/**
 * Horizontal alignment options for popover positioning
 */
export type PopoverXAlign = 'start' | 'center' | 'end';

/**
 * Vertical alignment options for popover positioning
 */
export type PopoverYAlign = 'below' | 'above';

/**
 * Popover Component
 *
 * A versatile popover container that displays contextual content when triggered by hover
 * or focus interactions. Built with accessibility in mind and supports multiple positioning
 * options with smooth animations.
 *
 * Features:
 * - Hover and focus-based triggering
 * - Multiple positioning options (above/below, start/center/end)
 * - Accessibility compliant with ARIA attributes
 * - Smooth animations with configurable delays
 * - Optional directional arrows
 * - Automatic z-index management
 * - Responsive design support
 *
 * Architecture:
 * - Main Popover acts as trigger container
 * - Popover.Detail renders the actual popover content
 * - Uses CSS groups for coordinated hover/focus states
 * - Unique identifier system prevents conflicts
 *
 * @example
 * Basic hover popover:
 * ```jsx
 * <Popover identifier="help-tooltip">
 *   <button>Need Help?</button>
 *
 *   <Popover.Detail identifier="help-tooltip">
 *     <div>This is helpful information!</div>
 *   </Popover.Detail>
 * </Popover>
 * ```
 *
 * @example
 * Focus-triggered popover:
 * ```jsx
 * <Popover identifier="focus-menu">
 *   <input placeholder="Focus me" />
 *
 *   <Popover.Detail
 *     identifier="focus-menu"
 *     isFocusable
 *     isOverable={false}
 *   >
 *     <div>Focus-only menu content</div>
 *   </Popover.Detail>
 * </Popover>
 * ```
 *
 * @example
 * Positioned popover with custom alignment:
 * ```jsx
 * <Popover identifier="positioned">
 *   <span>Hover me</span>
 *
 *   <Popover.Detail
 *     identifier="positioned"
 *     xAlign="end"
 *     yAlign="above"
 *     displayArrow={false}
 *   >
 *     <div>Above and right-aligned</div>
 *   </Popover.Detail>
 * </Popover>
 * ```
 *
 * Accessibility Features:
 * - Proper ARIA labeling and relationships
 * - Keyboard navigation support
 * - Screen reader compatibility
 * - Focus management
 *
 * Performance Considerations:
 * - CSS-only animations for smooth transitions
 * - Efficient group-based state management
 * - Minimal DOM updates during interactions
 *
 * @param props - Popover component props
 * @returns Trigger container with popover functionality
 */
export const PopoverStatic: PopoverType = ({
  children,
  className,
  identifier,
  ...props
}) => {
  const name = `${identifier}${useId()}`;
  const { triggerId } = usePopoverIds(name);

  return (
    <PopoverNameContext value={name}>
      <div
        className={cn(`group/popover relative flex cursor-pointer`, className)}
        id={triggerId}
        aria-haspopup
        {...props}
      >
        {children}
      </div>
    </PopoverNameContext>
  );
};

/**
 * Props for the Popover.Detail component
 * Extends HTMLDivElement attributes for styling flexibility
 */
export type DetailProps = ComponentProps<typeof Container> & {
  /** Whether the popover responds to focus events on the trigger */
  isFocusable?: boolean;
  /** Controls visibility state - undefined allows automatic hover/focus control */
  isHidden?: boolean;
  /** Whether the popover responds to hover events on the trigger */
  isOverable?: boolean;
  /** Unique identifier matching the trigger's identifier for accessibility */
  identifier: string;
  /** Horizontal positioning relative to trigger */
  xAlign?: PopoverXAlign | `${PopoverXAlign}`;
  /** Vertical positioning relative to trigger */
  yAlign?: PopoverYAlign | `${PopoverYAlign}`;
  /** Whether to display the directional arrow indicator */
  displayArrow?: boolean;
};

/**
 * Popover Detail Component
 *
 * The actual popover content container with advanced positioning, animation, and
 * accessibility features. Automatically manages visibility based on trigger interactions.
 *
 * Features:
 * - Precise positioning with alignment options
 * - Smooth fade and slide animations
 * - Configurable directional arrows
 * - Hover and focus interaction support
 * - Accessibility-compliant ARIA attributes
 * - High z-index for overlay behavior
 * - Automatic visibility management
 *
 * Positioning System:
 * - X-axis: START (left-aligned), CENTER (centered), or END (right-aligned)
 * - Y-axis: BELOW (underneath) or ABOVE (on top)
 * - The arrow spans the gap between the trigger and the panel
 * - The panel is as wide as its content, whatever the trigger width
 *
 * Arrow Indicators:
 * - CSS-generated arrow continuing the border of the panel
 * - Positioned based on alignment settings
 * - Points toward trigger for visual connection
 * - Can be disabled for clean, minimal appearance
 *
 * Animation Behavior:
 * - Starts invisible with opacity: 0
 * - Smooth 400ms transitions with easing
 * - 800ms delay for hover states (prevents flicker)
 * - Immediate hiding when trigger loses focus/hover
 *
 * @example
 * Rich content popover:
 * ```jsx
 * <Popover.Detail identifier="rich-content">
 *   <div className="p-4">
 *     <h3>Popover Title</h3>
 *     <p>Detailed information with multiple paragraphs.</p>
 *     <button>Action Button</button>
 *   </div>
 * </Popover.Detail>
 * ```
 *
 * @example
 * Menu-style popover:
 * ```jsx
 * <Popover.Detail
 * identifier="context-menu"
 * displayArrow={false}
 * xAlign="end"
 * >
 * <ul className="py-2">
 * <li><button className="w-full px-4 py-2">Edit</button></li>
 * <li><button className="w-full px-4 py-2">Delete</button></li>
 * </ul>
 * </Popover.Detail>
 * ```
 *
 * @param props - Popover Detail component props
 * @returns Positioned popover content with animations and accessibility
 */
const Detail: FC<DetailProps> = ({
  children,
  isHidden = undefined,
  isOverable = true,
  isFocusable = false,
  xAlign = 'start',
  yAlign = 'below',
  identifier,
  className,
  displayArrow = true,
  ...props
}) => {
  const { triggerId, panelId } = usePopoverIds(identifier);

  return (
    <Container
      transparency="xs"
      roundedSize="xl"
      role="group"
      aria-hidden={isHidden}
      aria-labelledby={triggerId}
      id={panelId}
      className={cn(
        'absolute z-60 shadow-lg ring-1 shadow-black/10 ring-text/15',

        /* Positioning */
        xAlign === 'start' && 'inset-s-0',
        xAlign === 'center' && 'left-1/2 -translate-x-1/2',
        xAlign === 'end' && 'inset-e-0',
        displayArrow ? 'my-[10px]' : 'my-4',
        yAlign === 'below' && 'top-full',
        yAlign === 'above' && 'bottom-full',

        /* Arrow: a rotated square sharing the background and the hairline of the
           panel, clipped to its outer half so it never covers the content */
        displayArrow &&
          'before:absolute before:size-3 before:rotate-45 before:border-text/15 before:bg-card before:content-[""]',

        /* Horizontal positioning */
        displayArrow && xAlign === 'start' && 'before:inset-s-3',
        displayArrow &&
          xAlign === 'center' &&
          'before:left-1/2 before:-translate-x-1/2',
        displayArrow && xAlign === 'end' && 'before:inset-e-3',

        /* Arrow pointing up (when popover is below trigger) */
        displayArrow &&
          yAlign === 'below' &&
          'before:-top-1.5 before:border-t before:border-l before:[clip-path:polygon(0_0,100%_0,0_100%)]',

        /* Arrow pointing down (when popover is above trigger) */
        displayArrow &&
          yAlign === 'above' &&
          'before:-bottom-1.5 before:border-r before:border-b before:[clip-path:polygon(100%_0,100%_100%,0_100%)]',

        /* Visibility management */
        'overflow-x-visible opacity-0 transition-all duration-400 ease-in-out',
        isHidden !== false ? 'invisible' : 'visible opacity-100 delay-800',
        isOverable &&
          `group-hover/popover:visible group-hover/popover:opacity-100 group-hover/popover:delay-800`,
        isFocusable &&
          `group-focus-within/popover:visible group-focus-within/popover:opacity-100 group-focus-within/popover:delay-800`,
        className
      )}
      {...props}
    >
      {children}
    </Container>
  );
};

/** Props of the button toggling a `Popover.Panel` */
export type PopoverTriggerProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  /** Identifier matching the `Popover.Panel` the button toggles */
  identifier: string;
};

/**
 * Button toggling the `Popover.Panel` of the same identifier on click.
 *
 * Relies on the native `popovertarget` link, so the browser handles the
 * toggle, the light dismiss and the `aria-expanded` state.
 *
 * @example
 * ```jsx
 * <Popover identifier="type-picker">
 *   <Popover.Trigger identifier="type-picker">Text</Popover.Trigger>
 *   <Popover.Panel identifier="type-picker">…</Popover.Panel>
 * </Popover>
 * ```
 */
const PopoverTrigger: FC<PopoverTriggerProps> = ({ identifier, ...props }) => {
  const { panelId } = usePopoverIds(identifier);

  return <button type="button" popoverTarget={panelId} {...props} />;
};

PopoverStatic.Detail = Detail;
PopoverStatic.Trigger = PopoverTrigger;

// Export Detail and Trigger for use in dynamic version
export { Detail, PopoverTrigger };
