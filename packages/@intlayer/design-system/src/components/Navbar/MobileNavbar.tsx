'use client';

import { useScrollBlockage } from '@hooks/useScrollBlockage';
import { useScrollDetection } from '@hooks/useScrollDetection';
import { cn } from '@utils/cn';
import {
  type ReactElement,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from 'react';
import { MaxHeightSmoother } from '../MaxHeightSmoother';
import type { TabSelectorItemProps } from '../TabSelector';
import { Burger } from './Burger';

/**
 * Props for the MobileNavbar component
 * @template T - The tab props type extending TabProps
 */
type MobileNavbarProps<T extends TabSelectorItemProps> = {
  /** Logo component or element displayed in the header */
  logo: ReactNode;
  /** Additional content displayed at the top of expanded mobile menu */
  topChildren?: ReactNode;
  /** Navigation sections displayed in the top area of expanded menu */
  topSections?: ReactElement<T>[];
  /** Additional content displayed at the bottom of expanded mobile menu */
  bottomChildren?: ReactNode;
  /** Navigation sections displayed in the bottom area of expanded menu */
  bottomSections?: ReactElement<T>[];
  /** Right-aligned items in the collapsed header (e.g., search, notifications) */
  rightItems?: ReactNode;
  /** Whether the navbar should be rollable (default: true) */
  rollable?: boolean;
  /**
   * Whether this navbar is the one on screen. The responsive switch is done in
   * CSS, so the desktop layout keeps this component mounted but hidden; a
   * hidden navbar must not lock the page scroll or answer scroll events.
   * Defaults to `true`, for the standalone use of this component.
   */
  isActive?: boolean;
};

/**
 * Mobile Navigation Bar Component
 *
 * A sophisticated mobile-first navigation component with rollable full-screen menu,
 * scroll-aware behavior, and smooth animations. Optimized for touch interactions and
 * mobile user experience patterns.
 *
 * Features:
 * - rollable hamburger menu with full-screen overlay
 * - Auto-hide on scroll down, show on scroll up for screen space optimization
 * - Background scroll prevention when menu is open
 * - Flexible content areas (top/bottom children and sections)
 * - Responsive layout with viewport-aware sizing
 * - Same hairline and blurred page background as the desktop navbar
 * - Opaque menu, above the floating buttons of the page
 *
 * Layout Structure:
 * ```
 * [Logo] ----------- [Right Items] [Burger]
 *           (when expanded)
 * ┌─────────────────────────────────────────┐
 * │ [Top Children]                          │
 * │ [Top Sections - Navigation Items]       │
 * │ [Bottom Sections - Navigation Items]    │
 * │ [Bottom Children]                       │
 * └─────────────────────────────────────────┘
 * ```
 *
 * Behavioral Features:
 * - Sticky positioning with dynamic hide/show based on scroll direction
 * - Background scroll locking when menu is expanded
 * - Click outside to close expanded menu
 * - Smooth height animations with MaxHeightSmoother
 * - Intelligent burger button visibility (only shown if sections exist)
 *
 * Animation Details:
 * - Full viewport height menu with dynamic height calculation
 *
 * @example
 * Basic mobile navbar:
 * ```tsx
 * <MobileNavbar
 *   logo={<MobileLogo />}
 *   topSections={primaryNavItems}
 *   rightItems={<SearchIcon />}
 * />
 * ```
 *
 * @example
 * Full-featured mobile navbar:
 * ```tsx
 * <MobileNavbar
 *   logo={<Logo />}
 *   topChildren={<WelcomeMessage />}
 *   topSections={mainNavItems}
 *   bottomSections={utilityNavItems}
 *   bottomChildren={<UserProfile />}
 *   rightItems={
 *     <>
 *       <NotificationIcon />
 *       <SearchIcon />
 *     </>
 *   }
 * />
 * ```
 *
 * Accessibility Features:
 * - Menu expanded state communicated via aria-expanded
 * - Focus management and keyboard navigation support
 * - Screen reader friendly with semantic nav structure
 *
 * @template T - Tab properties type extending TabProps for type safety
 * @param props - MobileNavbar component props
 * @returns Mobile navigation with rollable full-screen menu
 */
export const MobileNavbar = <T extends TabSelectorItemProps>({
  logo,
  topChildren,
  topSections = [],
  bottomChildren,
  bottomSections = [],
  rightItems,
  rollable = true,
  isActive = true,
}: MobileNavbarProps<T>) => {
  const [isHidden, setIsHidden] = useState<boolean>(false);
  const [isUnrolled, setIsUnrolled] = useState<boolean>(false);
  const [headerHeight, setHeaderHeight] = useState<number>(0);

  const navRef = useRef<HTMLDivElement>(null);

  useScrollBlockage({
    disableScroll: isActive && isUnrolled,
    key: 'mobile_nav',
  });

  useScrollDetection({
    onScrollUp: () => setIsHidden(false),
    onScrollDown: () => setIsHidden(true),
    isEnabled: isActive && !isUnrolled && rollable,
  });

  /**
   * Clears the transient state when the desktop layout takes over. Without it,
   * a viewport that grows past the breakpoint while the header is scrolled away
   * — or while the menu is open — restores that state on the way back, and the
   * user returns to a navbar that is translated off screen.
   */
  useEffect(() => {
    if (isActive) return;

    setIsHidden(false);
    setIsUnrolled(false);
  }, [isActive]);

  /**
   * Measures the collapsed header so the rolled-down panel can size itself to
   * the rest of the viewport.
   *
   * Reading `clientHeight` from the render body forced a layout on every
   * render, and `useScrollDetection` re-renders this component on each wheel
   * event — so the measurement ran once per scroll frame. A `ResizeObserver`
   * callback runs *after* layout, which makes the same read free, and the
   * height is published only when it actually changed.
   */
  useEffect(() => {
    const headerElement = navRef.current;

    if (!headerElement) return;

    const resizeObserver = new ResizeObserver(([entry]) => {
      if (!entry) return;

      // Border box, to stay equivalent to the `clientHeight` this replaces:
      // `contentRect` would drop the header's vertical padding.
      const measuredHeight =
        entry.borderBoxSize?.[0]?.blockSize ?? entry.contentRect.height;

      setHeaderHeight((previousHeight) =>
        previousHeight === measuredHeight ? previousHeight : measuredHeight
      );
    });

    resizeObserver.observe(headerElement);

    return () => resizeObserver.disconnect();
  }, []);

  const backDivHeight = isHidden ? 0 : headerHeight;

  const isBurgerShowed = topSections.length + bottomSections.length > 0;

  return (
    <nav
      className={cn(
        'sticky top-0 flex w-screen flex-col border-b border-neutral transition',
        // Opaque once open: a blur nested in the blurred header has no effect
        isUnrolled
          ? 'z-60 bg-background'
          : 'z-50 bg-background/80 backdrop-blur-2xl',
        isHidden ? '-translate-y-full' : 'translate-y-0'
      )}
      id="mobile-menu"
    >
      <div
        className="flex w-full items-center justify-between gap-1 px-4 py-2 sm:px-6 md:gap-[10vw] md:px-12"
        ref={navRef}
      >
        {logo}

        <div className="flex w-full flex-1 items-center justify-end gap-2">
          <div className="flex w-full items-center justify-end gap-1">
            {rightItems}
          </div>

          {isBurgerShowed && (
            <Burger
              isActive={isUnrolled}
              onClick={() => setIsUnrolled((isUnrolled) => !isUnrolled)}
            />
          )}
        </div>
      </div>

      <div className="absolute inset-s-0 bottom-0 w-full translate-y-full bg-background">
        <MaxHeightSmoother isHidden={!isUnrolled}>
          {/* oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- Catches the clicks of the links it holds */}
          <div
            className="flex w-full flex-col overflow-y-auto px-4 pt-2 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-foreground sm:px-6 md:px-12"
            onClick={() => setIsUnrolled(false)}
            style={{
              height: `calc(100dvh - ${backDivHeight}px)`,
            }}
          >
            {topChildren}
            <div className="flex flex-col">
              {topSections}
              {bottomSections}
            </div>

            <div className="mt-auto flex w-full items-center justify-center gap-1 pt-8">
              {bottomChildren}
            </div>
          </div>
        </MaxHeightSmoother>
      </div>
    </nav>
  );
};
