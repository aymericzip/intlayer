import { cn } from '@utils/cn';
import type { ButtonHTMLAttributes } from 'react';

/**
 * Props for the Burger menu component
 */
interface BurgerProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Whether the burger menu is in active/open state */
  isActive?: boolean;
}

/** Line of the burger: centered, then moved by the state. */
const lineStyle =
  'absolute start-1/2 top-1/2 -ms-2.5 -mt-px block h-0.5 w-5 rounded-full bg-text transition duration-300 motion-reduce:transition-none';

/**
 * Burger Menu Component
 *
 * An animated hamburger menu icon that transforms between closed and open states.
 * Commonly used in mobile navigation to toggle menu visibility.
 *
 * Features:
 * - Smooth CSS transitions between states (300ms duration)
 * - Accessible with proper ARIA attributes
 * - Screen reader support with descriptive labels
 * - Native button, usable with the keyboard
 * - Responsive sizing (40px × 40px clickable area)
 * - Two thin lines, as light as the outlined icons beside it
 *
 * Animation States:
 * - Closed: Two horizontal parallel lines
 * - Open: Both lines meet and rotate to form an X
 *
 * Accessibility Features:
 * - `aria-expanded` reflects current menu state
 * - `aria-controls` links to controlled menu element
 * - Dynamic `aria-label` describes current action
 *
 * @example
 * Basic usage:
 * ```tsx
 * const [isMenuOpen, setIsMenuOpen] = useState(false);
 *
 * <Burger
 *   isActive={isMenuOpen}
 *   onClick={() => setIsMenuOpen(!isMenuOpen)}
 * />
 * ```
 *
 * @example
 * With custom styling:
 * ```tsx
 * <Burger
 *   isActive={isMenuOpen}
 *   onClick={toggleMenu}
 *   className="lg:hidden"
 *   style={{ zIndex: 1000 }}
 * />
 * ```
 *
 * @param props - Burger component props
 * @returns Animated burger menu JSX element
 */
export const Burger = ({
  isActive = false,
  className,
  ...props
}: BurgerProps) => (
  <button
    type="button"
    className={cn(
      'relative -me-2.5 size-10 shrink-0 cursor-pointer',
      className
    )}
    aria-expanded={isActive}
    aria-controls="mobile-menu"
    aria-label={isActive ? 'Close menu' : 'Open menu'}
    {...props}
  >
    <span
      className={cn(lineStyle, isActive ? 'rotate-45' : '-translate-y-[3.5px]')}
    />
    <span
      className={cn(lineStyle, isActive ? '-rotate-45' : 'translate-y-[3.5px]')}
    />
  </button>
);
