'use client';

import { useHorizontalSwipe } from '@hooks/useHorizontalSwipe';
import { cn, cva, type VariantProps } from '@utils/cn';
import { playSound } from '@utils/playSound';
import {
  Children,
  createContext,
  type HTMLAttributes,
  isValidElement,
  type ReactElement,
  type ReactNode,
  useCallback,
  useMemo,
  useState,
} from 'react';
import { TabSelector } from '../TabSelector';
import { useTabContext } from './TabContext';

/**
 * Builds an id fragment usable in `id` / `aria-controls`.
 *
 * Tab values come from markdown (`<Tab value="Extract command">`), so they can
 * hold spaces — which makes `aria-controls` reference a list of ids rather than
 * the one panel, and silently breaks the association for screen readers.
 */
const toIdFragment = (value: string) =>
  value
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]/g, '');

/**
 * Builds one id fragment per tab, free of collisions.
 *
 * Sanitizing alone is not enough: two values can reduce to the same fragment
 * (`>=9.4` and `<9.4` both reduce to `94`), which would give two tabs the same
 * DOM id and cross-wire `aria-controls` between their panels.
 */
const toIdFragments = (values: string[]): string[] => {
  const fragmentUsageCount = new Map<string, number>();

  return values.map((value, index) => {
    const fragment = toIdFragment(value) || String(index);
    const previousUsageCount = fragmentUsageCount.get(fragment) ?? 0;

    fragmentUsageCount.set(fragment, previousUsageCount + 1);

    return previousUsageCount === 0
      ? fragment
      : `${fragment}-${previousUsageCount + 1}`;
  });
};

// Context for managing tab state
type TabContextType = {
  activeTab: string;
  setActiveTab: (tab: string) => void;
};

const TabContext = createContext<TabContextType | undefined>(undefined);

// Tab container variants
const tabContainerVariant = cva('relative w-full rounded-lg', {
  variants: {
    background: {
      with: 'border bg-background/2 shadow-[0_0_10px_-15px_rgba(0,0,0,0.3)] backdrop-blur',
      without: '',
    },
    variant: {
      default: '',
      bordered: 'border-2',
      ghost: 'border-0 bg-transparent shadow-none',
    },
  },
  order: ['background', 'variant'],
  defaultVariants: {
    variant: 'default',
  },
});

export type TabProps = HTMLAttributes<HTMLDivElement> &
  VariantProps<typeof tabContainerVariant> & {
    defaultTab?: string;
    group?: string;
    children: ReactNode;
    headerClassName?: string;
    fullHeight?: boolean;
  };

export type TabItemProps = HTMLAttributes<HTMLDivElement> & {
  label?: string;
  value?: string;
  disabled?: boolean;
  children: ReactNode;
};

/** A tab item whose identifier has been resolved to a usable string. */
type ResolvedTabItem = TabItemProps & { value: string };

/**
 * Resolves the identifier of a tab.
 *
 * Both `label` and `value` are optional for markdown-authored tabs
 * (`<Tab label="next-intl">`), so the identifier falls back to the label, then
 * to the position, keeping every tab addressable instead of rendering ids from
 * `undefined`.
 */
const resolveTabValue = (
  { value, label }: TabItemProps,
  index: number
): string => {
  const identifier = value ?? label;

  return typeof identifier === 'string' ? identifier : String(index);
};

/**
 * TabItem component that represents a single tab
 * Must be used as a child of the Tab component
 */
const TabItem = ({ children, ...props }: TabItemProps) => (
  // This component is primarily used for its props by the parent Tab component
  // The actual rendering is handled by the Tab component
  <div {...props}>{children}</div>
);

// Add display name for better debugging
TabItem.displayName = 'TabItem';

/**
 * Tab container component that manages tab state and renders tab headers and content
 *
 * Example:
 * ```jsx
 * <Tab defaultTab="tab1">
 *   <Tab.Item label="First Tab" value="tab1">
 *     Content for first tab
 *   </Tab.Item>
 *   <Tab.Item label="Second Tab" value="tab2">
 *     Content for second tab
 *   </Tab.Item>
 * </Tab>
 * ```
 */
const TabComponent = ({
  defaultTab,
  group,
  variant,
  children,
  className,
  headerClassName,
  fullHeight,
  ...props
}: TabProps) => {
  // Extract TabItem children to get their props
  const tabItems: ResolvedTabItem[] = (
    Children.toArray(children).filter((child) => {
      return isValidElement(child) && child.type === TabItem;
    }) as ReactElement<TabItemProps>[]
  ).map((child, index) => ({
    ...child.props,
    value: resolveTabValue(child.props, index),
  }));

  const firstTabValue = tabItems[0]?.value;
  const isDefaultTabValid =
    defaultTab !== undefined &&
    tabItems.some((tab) => tab.value === defaultTab);
  const fallbackTabValue = isDefaultTabValid ? defaultTab : firstTabValue;

  const { tabsValues, setTabsValues } = useTabContext();
  const [activeTab, setActiveTab] = useState(defaultTab ?? firstTabValue ?? '');
  const [prevDefaultTab, setPrevDefaultTab] = useState(defaultTab);

  if (defaultTab !== prevDefaultTab) {
    setPrevDefaultTab(defaultTab);
    if (isDefaultTabValid) {
      setActiveTab(defaultTab);
    }
  }

  const hasGroup = Boolean(group && typeof tabsValues === 'object');
  const preferredTab = hasGroup && group ? tabsValues?.[group] : activeTab;
  const isPreferredTabValid = tabItems.some(
    (tab) => tab.value === preferredTab
  );

  if (
    !hasGroup &&
    !isPreferredTabValid &&
    fallbackTabValue !== undefined &&
    activeTab !== fallbackTabValue
  ) {
    setActiveTab(fallbackTabValue);
  }

  const currentTabValue = isPreferredTabValid
    ? preferredTab
    : (fallbackTabValue ?? defaultTab ?? firstTabValue ?? '');

  const activeTabIndex =
    tabItems.length === 0
      ? -1
      : Math.max(
          0,
          tabItems.findIndex((tab) => tab.value === currentTabValue)
        );

  const tabsCount = tabItems.length;
  const idFragments = toIdFragments(tabItems.map(({ value }) => value));

  const { containerProps, dragDeltaPct, isDragging } = useHorizontalSwipe({
    itemIndex: activeTabIndex,
    itemCount: tabsCount,
    onSwipeLeft: () => {
      const targetIndex = Math.min(tabsCount - 1, activeTabIndex + 1);
      const nextValue = tabItems[targetIndex]?.value;
      if (nextValue) handleSetActiveTab(nextValue);
    },
    onSwipeRight: () => {
      const targetIndex = Math.max(0, activeTabIndex - 1);
      const nextValue = tabItems[targetIndex]?.value;
      if (nextValue) handleSetActiveTab(nextValue);
    },
  });

  const handleSetActiveTab = useCallback(
    (tab: string) => {
      setActiveTab(tab);

      if (group && typeof setTabsValues === 'function') {
        setTabsValues((prev) => ({ ...prev, [group]: tab }));
      }
    },
    [group, setTabsValues]
  );

  const contextValue = useMemo<TabContextType>(
    () => ({
      activeTab: currentTabValue ?? '',
      setActiveTab: handleSetActiveTab,
    }),
    [currentTabValue, handleSetActiveTab]
  );

  return (
    <TabContext.Provider value={contextValue}>
      <div
        className={cn(
          tabContainerVariant({ variant }),
          fullHeight && 'flex h-full flex-col overflow-hidden',
          className
        )}
        {...props}
      >
        {/* Tab Headers — `TabSelector` is the tablist; wrapping it in another
            one would nest two, leaving the outer without any `tab` child. */}
        <div className={cn('flex shrink-0 gap-3 p-3', headerClassName)}>
          <TabSelector
            selectedChoice={currentTabValue}
            tabs={tabItems.map(({ label, value, disabled }, index) => {
              const isActive = currentTabValue === value;
              const idFragment = idFragments[index];

              return (
                <button
                  key={value}
                  className={cn(
                    'cursor-pointer rounded-md px-4 py-1 text-sm font-medium whitespace-nowrap transition-colors focus:outline-none',
                    !isActive && 'text-muted-foreground'
                  )}
                  data-active={isActive}
                  disabled={disabled}
                  onClick={() => {
                    if (disabled) return;

                    handleSetActiveTab(value);
                    if (!isActive) playSound('select');
                  }}
                  role="tab"
                  aria-selected={isActive}
                  aria-controls={`tabpanel-${idFragment}`}
                  id={`tab-${idFragment}`}
                  type="button"
                >
                  {label ?? value}
                </button>
              );
            })}
            hoverable
            color="text"
          />
        </div>
        {/* Tab Content */}
        {/* Clipper: no overflow; uses clip-path */}
        <div
          className={cn(
            'relative w-full min-w-0 overflow-x-clip [-webkit-clip-path:inset(0)] [clip-path:inset(0)]',
            fullHeight && 'min-h-0 flex-1'
          )}
          {...containerProps}
        >
          {/* Track — presentational: it carries the sliding transform, while
              the panels it holds are the tablist's controlled regions. */}
          <div
            className={cn(
              'grid w-full min-w-0',
              fullHeight && 'h-full',
              isDragging
                ? 'transition-none'
                : 'transition-transform duration-300 ease-in-out'
            )}
            style={{
              gridTemplateColumns: `repeat(${tabItems.length}, 100%)`,
              transform: `translateX(-${activeTabIndex * 100 - (isDragging ? dragDeltaPct : 0)}%)`,
            }}
          >
            {tabItems.map(
              ({ value, children, className: itemClassName }, index) => {
                const isActive = index === activeTabIndex;
                const idFragment = idFragments[index];

                return (
                  <div
                    key={value}
                    role="tabpanel"
                    aria-labelledby={`tab-${idFragment}`}
                    id={`tabpanel-${idFragment}`}
                    // `inert` takes the whole subtree out of the tab order and
                    // the accessibility tree at once. `aria-hidden` alone leaves
                    // the buttons and links of an off-screen panel focusable,
                    // which strands keyboard users on invisible controls.
                    inert={!isActive}
                    tabIndex={isActive ? 0 : -1}
                    data-active={isActive}
                    className={cn(
                      'w-full min-w-0 p-3 opacity-100 transition-opacity duration-300 ease-in-out',
                      fullHeight && 'h-full overflow-y-auto',
                      !isActive && 'pointer-events-none opacity-0', // prevent offscreen interaction
                      itemClassName
                    )}
                  >
                    <div
                      className={cn(
                        'flex w-full min-w-0 flex-col items-stretch gap-6',
                        fullHeight && 'min-h-full'
                      )}
                    >
                      {children}
                    </div>
                  </div>
                );
              }
            )}
          </div>
        </div>
      </div>
    </TabContext.Provider>
  );
};

// Create the compound component
export const Tab = Object.assign(TabComponent, {
  Item: TabItem,
});
