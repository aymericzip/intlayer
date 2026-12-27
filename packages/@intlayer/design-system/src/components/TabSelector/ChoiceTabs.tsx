'use client';

import { cn } from '@utils/cn';
import { playSound } from '@utils/playSound';
import { type ReactNode, useEffect, useRef } from 'react';
import { ScrollFade } from '../ScrollFade';
import { TabSelector } from './TabSelector';

export type TabChoice<Value extends string> = {
  value: Value;
  label: ReactNode;
  /** Language of the label, when it is not the one of the page. */
  locale?: string;
  /** Tooltip of the choice. */
  title?: string;
};

export type ChoiceTabsProps<Value extends string> = {
  /** Name of the group, for screen readers. */
  label: string;
  choices: readonly TabChoice<Value>[];
  /** Nothing is underlined when it is `undefined`. */
  selected?: Value;
  onSelect: (value: Value) => void;
  /** Ignores the clicks, and dims the choices that are not selected. */
  isDisabled?: boolean;
  /** Shares the whole width between the choices, above a base line. */
  isFullWidth?: boolean;
  className?: string;
};

/**
 * One choice among a few words on a single line, underlined by the tab
 * selector. A line too long for its container scrolls.
 */
export const ChoiceTabs = <Value extends string>({
  label,
  choices,
  selected,
  onSelect,
  isDisabled = false,
  isFullWidth = false,
  className,
}: ChoiceTabsProps<Value>) => {
  const scrollerRef = useRef<HTMLDivElement>(null);

  // Keeps the current choice visible, without moving the page
  useEffect(() => {
    const scroller = scrollerRef.current;
    const tab = scroller?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!scroller || !tab) return;

    const scrollerBox = scroller.getBoundingClientRect();
    const tabBox = tab.getBoundingClientRect();

    scroller.scrollBy?.({
      left:
        tabBox.left +
        tabBox.width / 2 -
        (scrollerBox.left + scrollerBox.width / 2),
      behavior: 'smooth',
    });
  }, [selected]);

  return (
    <ScrollFade
      ref={scrollerRef}
      orientation="horizontal"
      className={cn('min-w-0 [scrollbar-width:none]', className)}
    >
      <TabSelector
        aria-label={label}
        indicator="underline"
        hoverable={!isDisabled}
        selectedChoice={selected ?? ''}
        onTabClick={(key) => {
          const choice = choices.find(({ value }) => value === key);
          if (!choice || isDisabled) return;

          onSelect(choice.value);
          if (choice.value !== selected) playSound('select');
        }}
        className={cn(
          isFullWidth
            ? 'h-fit w-max min-w-full gap-0 border-b border-neutral/20'
            : 'size-fit gap-5'
        )}
        tabs={choices.map(({ value, label: word, locale, title }) => (
          <button
            key={value}
            type="button"
            lang={locale}
            title={title}
            // Not `disabled`: the keyboard focus would be lost
            aria-disabled={isDisabled || undefined}
            className={cn(
              'flex h-9 cursor-pointer items-center rounded-sm text-base whitespace-nowrap text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-text/60 focus-visible:ring-inset aria-disabled:cursor-default aria-disabled:not-aria-selected:opacity-50 aria-selected:text-foreground',
              isFullWidth &&
                'h-11 flex-1 justify-center gap-2 px-3 text-sm font-medium'
            )}
          >
            {word}
          </button>
        ))}
      />
    </ScrollFade>
  );
};
