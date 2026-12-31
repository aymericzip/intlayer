'use client';

import {
  type ItemSelectorOrientation,
  useItemSelector,
} from '@hooks/useItemSelector';
import { cn, cva, type VariantProps } from '@utils/cn';
import {
  cloneElement,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactElement,
  useEffect,
  useRef,
} from 'react';

export type TabSelectorColor = 'error' | 'neutral' | 'light' | 'dark' | 'text';

const tabSelectorVariant = cva(
  'relative z-0 flex size-full flex-row items-center gap-2',
  {
    variants: {
      color: {
        error: 'border-error bg-error text-error',
        neutral: 'border-neutral text-neutral',
        light: 'border-white text-white',
        dark: 'border-neutral-800 text-neutral-800',
        text: 'border-text text-foreground',
      },
    },
    defaultVariants: {
      color: 'text',
    },
  }
);

const indicatorVariant = cva(
  // Hidden while `useSortable` moves the tabs away from their measured places
  'absolute -z-1 duration-300 ease-in-out in-data-sorting:opacity-0! motion-reduce:transition-none',
  {
    variants: {
      color: {
        error: 'bg-error/10 aria-selected:text-foreground',
        neutral: 'bg-neutral/10 aria-selected:text-white/10',
        light: 'bg-white/10 aria-selected:text-black',
        dark: 'bg-neutral-800/10 aria-selected:text-white',
        text: 'bg-text/10 aria-selected:text-foreground-opposite',
      },
      orientation: {
        horizontal: 'top-0 h-full w-auto transition-[left,width]',
        vertical: 'inset-s-0 h-auto w-full transition-[top,height]',
      },
      indicator: {
        pill: 'rounded-lg [corner-shape:squircle] supports-[corner-shape:squircle]:rounded-xl',
        underline: '',
      },
    },
    order: ['color', 'orientation', 'indicator'],
    compoundVariants: [
      {
        indicator: 'underline',
        orientation: 'horizontal',
        className: 'top-auto bottom-0 h-0.5',
      },
      {
        indicator: 'underline',
        orientation: 'vertical',
        className: 'w-0.5',
      },
      { indicator: 'underline', color: 'error', className: 'bg-error' },
      { indicator: 'underline', color: 'neutral', className: 'bg-neutral' },
      { indicator: 'underline', color: 'light', className: 'bg-white' },
      { indicator: 'underline', color: 'dark', className: 'bg-neutral-800' },
      { indicator: 'underline', color: 'text', className: 'bg-text' },
    ],
    defaultVariants: {
      orientation: 'horizontal',
      indicator: 'pill',
    },
  }
);

/** Shape that slides to the selected tab: a filled background or a thin line. */
export type TabSelectorIndicator = 'pill' | 'underline';

export type TabSelectorItemProps = HTMLAttributes<HTMLElement> & {
  key: string | number;
};

export type TabSelectorProps<T extends TabSelectorItemProps> = {
  tabs: ReactElement<T>[];
  selectedChoice: T['key'];
  onTabClick?: (choice: T['key']) => void;
  hoverable?: boolean;
  orientation?: ItemSelectorOrientation;
  /** @default 'pill' */
  indicator?: TabSelectorIndicator;
} & HTMLAttributes<HTMLElement> &
  Omit<VariantProps<typeof tabSelectorVariant>, 'color'> & {
    color?: TabSelectorColor | `${TabSelectorColor}`;
  };

/**
 *
 * Component that allows the user to select one of the provided choices.
 *
 * Example:
 * ```jsx
 * <TabSelector
 *   selectedChoice="option1"
 *   onTabClick={(choice) => console.log(choice)}
 *   hoverable={true}
 * >
 *   <Button key="option1"/>
 *   <Button key="option2"/>
 *   <Button key="option3"/>
 * </TabSelector>
 * ```
 */
export const TabSelector = <T extends TabSelectorItemProps>({
  tabs,
  selectedChoice,
  onTabClick,
  color = 'text',
  hoverable = false,
  orientation = 'horizontal',
  indicator = 'pill',
  className,
  ...props
}: TabSelectorProps<T>) => {
  const optionsRefs = useRef<HTMLElement[]>([]);
  const indicatorRef = useRef<HTMLDivElement | null>(null);
  const { choiceIndicatorPosition, scheduleMeasurement } = useItemSelector(
    optionsRefs,
    { isHoverable: hoverable, orientation }
  );

  const tabOrder = JSON.stringify(tabs.map((tab) => tab.key));

  // Tabs that swap their places move without being resized
  useEffect(() => {
    scheduleMeasurement();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedChoice, tabOrder]);

  /**
   * Arrow keys move the focus between the tabs. Enter or Space selects the
   * focused one: tabs can be links, which must not open while browsing them.
   */
  const moveFocus = (event: KeyboardEvent<HTMLElement>) => {
    const isRightToLeft =
      getComputedStyle(event.currentTarget).direction === 'rtl';
    const offsetsByKey: Record<string, number> =
      orientation === 'vertical'
        ? { ArrowDown: 1, ArrowUp: -1 }
        : {
            ArrowRight: isRightToLeft ? -1 : 1,
            ArrowLeft: isRightToLeft ? 1 : -1,
          };
    const offset = offsetsByKey[event.key];
    const tabElements = optionsRefs.current.filter(Boolean);
    const focusedIndex = tabElements.indexOf(event.currentTarget);
    if (offset === undefined || focusedIndex === -1) return;

    event.preventDefault();
    tabElements[
      (focusedIndex + offset + tabElements.length) % tabElements.length
    ]?.focus();
  };

  // Without a selected tab, the first one still takes the keyboard focus
  const hasSelection = tabs.some((tab) => tab.key === selectedChoice);

  return (
    <div
      {...props}
      className={cn(
        tabSelectorVariant({
          color,
        }),
        className
      )}
      aria-orientation={orientation}
      aria-multiselectable="false"
      role="tablist"
    >
      {tabs.map((Tab, index) => {
        const key = Tab.key!;

        // Non-selectable decoration (section heading, divider) between tabs.
        if ((Tab.props as Record<string, unknown>)['data-tab-skip']) return Tab;

        const isSelected = selectedChoice === key;

        return cloneElement(Tab, {
          key: key ?? index,
          role: 'tab',
          onClick: (e: MouseEvent<HTMLElement>) => {
            Tab.props?.onClick?.(e);
            onTabClick?.(key);
          },
          onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
            Tab.props?.onKeyDown?.(event);
            moveFocus(event);
          },
          'aria-selected': isSelected,
          'data-active': isSelected as unknown as string,
          tabIndex: isSelected || (!hasSelection && index === 0) ? 0 : -1,
          ref: (el: HTMLElement) => {
            optionsRefs.current[index] = el!;
          },
        } as unknown as T);
      })}
      {choiceIndicatorPosition && (
        <div
          className={cn(
            indicatorVariant({
              color,
              orientation,
              indicator,
            })
          )}
          style={choiceIndicatorPosition}
          ref={indicatorRef}
          key={`${selectedChoice}${tabOrder}`}
        />
      )}
    </div>
  );
};
