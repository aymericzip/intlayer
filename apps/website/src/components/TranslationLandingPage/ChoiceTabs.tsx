import { TabSelector } from '@intlayer/design-system/tab-selector';
import { useEffect, useRef } from 'react';
import type { WordChoice } from './WordPicker';

type ChoiceTabsProps<Value extends string> = {
  /** Name of the group, for screen readers. */
  label: string;
  choices: readonly WordChoice<Value>[];
  selected: Value;
  onSelect: (value: Value) => void;
};

/** One choice among a few words, underlined by the design system tab selector. */
export const ChoiceTabs = <Value extends string>({
  label,
  choices,
  selected,
  onSelect,
}: ChoiceTabsProps<Value>) => {
  const scrollerRef = useRef<HTMLDivElement>(null);

  // Keeps the current choice visible on phones, without moving the page
  useEffect(() => {
    const scroller = scrollerRef.current;
    const tab = scroller?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!scroller || !tab) return;

    const scrollerBox = scroller.getBoundingClientRect();
    const tabBox = tab.getBoundingClientRect();

    scroller.scrollBy({
      left:
        tabBox.left +
        tabBox.width / 2 -
        (scrollerBox.left + scrollerBox.width / 2),
      behavior: 'smooth',
    });
  }, [selected]);

  return (
    <div
      ref={scrollerRef}
      className="min-w-0 [scrollbar-width:none] overflow-x-auto"
    >
      <TabSelector
        aria-label={label}
        indicator="underline"
        hoverable
        selectedChoice={selected}
        onTabClick={(key) => {
          const choice = choices.find(({ value }) => value === key);
          if (choice) onSelect(choice.value);
        }}
        className="size-fit gap-5"
        tabs={choices.map(({ value, label: word, locale }) => (
          <button
            key={value}
            type="button"
            lang={locale}
            className="flex h-9 cursor-pointer items-center rounded-sm text-base whitespace-nowrap text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-text/60 focus-visible:ring-inset aria-selected:text-foreground"
          >
            {word}
          </button>
        ))}
      />
    </div>
  );
};
