import { cn } from '@utils/cn';
import type { FC, HTMLAttributes } from 'react';
import { Button, type ButtonProps } from '../Button';

/**
 * Props for the DropDown component
 */
export interface DropDownProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Unique identifier that links the trigger and panel for accessibility.
   * This is used to generate proper ARIA attributes.
   * @example "user-menu"
   * @example "language-selector"
   */
  identifier: string;
}

export type DropDownType = FC<DropDownProps> & {
  Trigger: FC<TriggerProps>;
  Panel: FC<PanelProps>;
};

/**
 * DropDown Component
 *
 * A compound component that provides dropdown/popover functionality with flexible trigger mechanisms.
 * Supports hover, focus, and controlled visibility states with proper accessibility features.
 *
 * @example
 * ```tsx
 * // Basic hover dropdown
 * <DropDown identifier="menu">
 *   <DropDown.Trigger identifier="menu">
 *     Open Menu
 *   </DropDown.Trigger>
 *   <DropDown.Panel identifier="menu" isOverable>
 *     <div>Menu content</div>
 *   </DropDown.Panel>
 * </DropDown>
 *
 * // Focus-based dropdown for accessibility
 * <DropDown identifier="accessible-menu">
 *   <DropDown.Trigger identifier="accessible-menu">
 *     Keyboard Accessible Menu
 *   </DropDown.Trigger>
 *   <DropDown.Panel identifier="accessible-menu" isFocusable>
 *     <div>Accessible content</div>
 *   </DropDown.Panel>
 * </DropDown>
 *
 * // Controlled dropdown
 * <DropDown identifier="controlled">
 *   <DropDown.Trigger identifier="controlled">
 *     Controlled Menu
 *   </DropDown.Trigger>
 *   <DropDown.Panel identifier="controlled" isHidden={!isOpen}>
 *     <div>Controlled content</div>
 *   </DropDown.Panel>
 * </DropDown>
 * ```
 *
 * @component
 * @accessibility
 * - Uses proper ARIA attributes (aria-haspopup, aria-labelledby, etc.)
 * - Supports keyboard navigation with focus management
 * - Screen reader compatible with proper role and labeling
 * - Maintains focus trap within dropdown when needed
 */
export const DropDown: DropDownType = ({
  children,
  className,
  identifier,
  ...props
}) => (
  <div
    className={cn(`group/dropdown relative flex`, className)}
    aria-label={`DropDown ${identifier}`}
    id={`dropdown-container-${identifier}`}
    {...props}
  >
    {children}
  </div>
);

/**
 * Props for the DropDown.Trigger component
 */
export interface TriggerProps extends Partial<ButtonProps> {
  /**
   * Unique identifier that matches the parent DropDown identifier
   * @example "user-menu"
   */
  identifier: string;
}

/**
 * DropDown.Trigger Component
 *
 * The clickable/focusable element that controls the dropdown panel visibility.
 * Built on top of the Button component with enhanced dropdown-specific behaviors.
 *
 * @example
 * ```tsx
 * <DropDown.Trigger identifier="menu">
 *   <div>Click to open</div>
 * </DropDown.Trigger>
 * ```
 *
 * @component
 * @accessibility
 * - Automatically generates appropriate ARIA attributes
 * - Maintains proper focus management across browsers
 * - Works with keyboard navigation (Tab, Enter, Space)
 * - Announces dropdown state to screen readers
 *
 * @note Don't nest Button components inside the Trigger - it's already a button
 */
const Trigger: FC<TriggerProps> = ({
  children,
  identifier,
  className,
  label,
  ...props
}) => (
  <Button
    className={cn([
      'w-full cursor-pointer',
      'group-focus-within/dropdown:bg-current/20 group-focus-within/dropdown:ring-4',
      className,
    ])}
    label={label ?? `Open panel ${identifier}`}
    aria-haspopup="true"
    aria-controls={`dropdown-panel-${identifier}`}
    id={`dropdown-trigger-${identifier}`}
    onClick={(e) => {
      // Ensure focus behavior is consistent across all mobile browsers
      (e.currentTarget as HTMLButtonElement).focus();
    }}
    variant="none"
    {...props}
  >
    {children}
  </Button>
);

/**
 * Horizontal alignment options for the dropdown panel relative to the trigger
 */
export type DropDownAlign = 'start' | 'end';

/**
 * Vertical alignment options for the dropdown panel relative to the trigger
 */
export type DropDownYAlign = 'below' | 'above';

/**
 * Props for the DropDown.Panel component
 */
export interface PanelProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Whether the panel should be visible when the trigger is focused.
   * Enables keyboard accessibility for the dropdown.
   * @default false
   */
  isFocusable?: boolean;

  /**
   * Controls panel visibility explicitly.
   * - `true`: Panel is hidden
   * - `false`: Panel is visible
   * - `undefined`: Panel visibility controlled by hover/focus states
   * @default undefined
   */
  isHidden?: boolean;

  /**
   * Whether the panel should be visible when hovering over the trigger.
   * Provides quick access via mouse interaction.
   * @default false
   */
  isOverable?: boolean;

  /**
   * Unique identifier that matches the parent DropDown identifier
   * @example "user-menu"
   */
  identifier: string;

  /**
   * Horizontal alignment of the panel relative to the trigger
   * @default 'start'
   */
  align?: DropDownAlign | `${DropDownAlign}`;

  /**
   * Vertical alignment of the panel relative to the trigger
   * @default 'below'
   */
  yAlign?: DropDownYAlign | `${DropDownYAlign}`;

  /**
   * Additional className applied directly to the MaxHeightSmoother container.
   * Useful for adding transition delays — e.g. `"delay-0 group-hover/dropdown:delay-500"`
   * gives an open delay while keeping the close instant.
   */
  smootherClassName?: string;
}

/**
 * DropDown.Panel Component
 *
 * The content area that appears when the dropdown is triggered.
 * Supports multiple trigger methods (hover, focus, controlled) with smooth animations.
 *
 * @example
 * ```tsx
 * // Hover-triggered panel
 * <DropDown.Panel identifier="menu" isOverable>
 *   <div>Content appears on hover</div>
 * </DropDown.Panel>
 *
 * // Focus-triggered panel (accessible)
 * <DropDown.Panel identifier="menu" isFocusable>
 *   <div>Content appears on focus</div>
 * </DropDown.Panel>
 *
 * // Controlled panel
 * <DropDown.Panel identifier="menu" isHidden={!isOpen}>
 *   <div>Content visibility controlled externally</div>
 * </DropDown.Panel>
 *
 * // Right-aligned panel
 * <DropDown.Panel identifier="menu" align="end" isOverable>
 *   <div>Right-aligned content</div>
 * </DropDown.Panel>
 *
 * // Panel opening above the trigger
 * <DropDown.Panel identifier="menu" yAlign="above" isOverable>
 *   <div>Content appears above</div>
 * </DropDown.Panel>
 * ```
 *
 * @component
 * @accessibility
 * - Proper ARIA attributes (role, aria-labelledby, aria-hidden)
 * - Smooth height transitions with MaxHeightSmoother
 * - Keyboard navigation support when isFocusable is enabled
 * - Screen reader announcements for state changes
 */
const Panel: FC<PanelProps> = ({
  children,
  isHidden = undefined,
  isOverable = false,
  isFocusable = false,
  align = 'start',
  yAlign = 'below',
  identifier,
  className,
  smootherClassName,
  ...props
}) => (
  <div
    className={cn(
      'absolute z-100 min-w-full',
      yAlign === 'below' ? 'origin-top' : 'origin-bottom',
      'transition-[opacity,transform,visibility] duration-200 ease-out motion-reduce:transition-none',
      /* Horizontal positioning */
      align === 'start' && 'inset-s-0',
      align === 'end' && 'inset-e-0',
      /* Vertical positioning */
      yAlign === 'below' && 'top-[calc(100%+0.5rem)]',
      yAlign === 'above' && 'bottom-[calc(100%+0.5rem)]',
      /* Fills the gap with the trigger, so that crossing it keeps the hover */
      isOverable && 'before:absolute before:inset-x-0 before:h-2',
      isOverable && yAlign === 'below' && 'before:bottom-full',
      isOverable && yAlign === 'above' && 'before:top-full',
      /* Hidden by default */
      'pointer-events-none invisible scale-95 opacity-0',
      yAlign === 'below' ? '-translate-y-1' : 'translate-y-1',
      /* Controlled visibility */
      isHidden === false &&
        'pointer-events-auto visible translate-y-0 scale-100 opacity-100',
      isHidden === true && 'pointer-events-none invisible scale-95 opacity-0',
      /* Interaction triggers */
      isOverable &&
        'group-hover/dropdown:pointer-events-auto group-hover/dropdown:visible group-hover/dropdown:translate-y-0 group-hover/dropdown:scale-100 group-hover/dropdown:opacity-100',
      isFocusable &&
        'group-focus-within/dropdown:pointer-events-auto group-focus-within/dropdown:visible group-focus-within/dropdown:translate-y-0 group-focus-within/dropdown:scale-100 group-focus-within/dropdown:opacity-100',
      className,
      smootherClassName
    )}
    aria-hidden={isHidden}
    role="region"
    aria-labelledby={`dropdown-trigger-${identifier}`}
    id={`dropdown-panel-${identifier}`}
    {...props}
  >
    {children}
  </div>
);

DropDown.Trigger = Trigger;
DropDown.Panel = Panel;
