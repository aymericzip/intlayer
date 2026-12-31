import { ScrollFade } from '@intlayer/design-system/scroll-fade';
import {
  TabSelector,
  type TabSelectorItemProps,
} from '@intlayer/design-system/tab-selector';
import { cn } from '@intlayer/design-system/utils';
import {
  cloneElement,
  type ComponentProps,
  type KeyboardEvent,
  type FC,
  type ReactElement,
  useEffect,
  useRef,
} from 'react';

export const databaseTabClassName =
  'inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-base whitespace-nowrap text-text/70 hover:text-text aria-selected:font-medium aria-selected:text-text';

/** Scrollable selector shared by table links, variants and locale controls. */
export const DatabaseTabs: FC<{
  label: string;
  selected: string;
  tabs: ReactElement<TabSelectorItemProps>[];
  className?: string;
  indicator?: ComponentProps<typeof TabSelector>['indicator'];
}> = ({ label, selected, tabs, className, indicator }) => {
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = container.current;
    if (!element || element.scrollWidth <= element.clientWidth) return;
    const activeTab = element.querySelector('[aria-selected="true"]');
    if (!activeTab) return;
    const bounds = element.getBoundingClientRect();
    const active = activeTab.getBoundingClientRect();
    if (active.left < bounds.left)
      element.scrollLeft += active.left - bounds.left;
    else if (active.right > bounds.right)
      element.scrollLeft += active.right - bounds.right;
  }, [selected, tabs.length]);

  const focusTab = (event: KeyboardEvent<HTMLElement>) => {
    const { key, currentTarget } = event;
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(key)) return;
    const options = Array.from(
      currentTarget
        .closest('[role="tablist"]')
        ?.querySelectorAll<HTMLElement>('[role="tab"]') ?? []
    );
    const index = options.indexOf(currentTarget);
    if (index < 0) return;
    event.preventDefault();
    const forward =
      (key === 'ArrowRight') !==
      (getComputedStyle(currentTarget).direction === 'rtl');
    const next =
      key === 'Home'
        ? 0
        : key === 'End'
          ? options.length - 1
          : (index + (forward ? 1 : -1) + options.length) % options.length;
    options[next]?.focus();
  };

  return (
    <section aria-label={label} className={cn('min-w-0', className)}>
      <ScrollFade ref={container} orientation="horizontal">
        <TabSelector
          key={JSON.stringify(tabs.map((tab) => tab.key))}
          selectedChoice={selected}
          tabs={tabs.map((tab) => cloneElement(tab, { onKeyDown: focusTab }))}
          className="h-auto w-max gap-1"
          hoverable
          color="text"
          indicator={indicator}
        />
      </ScrollFade>
    </section>
  );
};
