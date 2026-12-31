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
 * Arrow of the panel: a soft bump whose sides flare into the border, drawn over
 * it so that the outline runs from the panel to the tip without a corner.
 */
export const PopoverArrow: FC<
  Pick<DetailProps, 'xAlign' | 'yAlign' | 'className'>
> = ({ xAlign, yAlign, className }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 20 10"
    className={cn(
      'absolute h-2.5 w-5 border-0 fill-card stroke-text/15',
      xAlign === 'start' && 'inset-s-3',
      xAlign === 'center' && 'left-1/2 -translate-x-1/2',
      xAlign === 'end' && 'inset-e-3',
      yAlign === 'below' && 'bottom-full',
      yAlign === 'above' && 'top-full rotate-180',
      className
    )}
  >
    <path
      stroke="none"
      d="M0 9.5C4.5 9.5 5.5 2.5 10 2.5C14.5 2.5 15.5 9.5 20 9.5V10H0Z"
    />
    <path
      fill="none"
      d="M0 9.5C4.5 9.5 5.5 2.5 10 2.5C14.5 2.5 15.5 9.5 20 9.5"
    />
  </svg>
);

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
 * - Soft curved arrow continuing the border of the panel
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
 * @example
 * Long content, scrolling under a title that stays in place:
 * ```jsx
 * <Popover.Detail
 *   identifier="history"
 *   isScrollable
 *   className="max-h-80"
 *   scrollClassName="p-3"
 *   header={<h4 className="p-3">History</h4>}
 * >
 *   <ol>…</ol>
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
  header,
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

        /* Visibility management */
        'overflow-x-visible opacity-0 transition-all duration-400 ease-in-out',
        isHidden !== false ? 'invisible' : 'visible opacity-100 delay-800',
        isOverable &&
          `group-hover/popover:visible group-hover/popover:opacity-100 group-hover/popover:delay-800`,
        isFocusable &&
          `group-focus-within/popover:visible group-focus-within/popover:opacity-100 group-focus-within/popover:delay-800`,
        className
      )}
      // Next to the content rather than in it, so a scroll area never clips it
      header={
        <>
          {displayArrow && <PopoverArrow xAlign={xAlign} yAlign={yAlign} />}
          {header}
        </>
      }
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
