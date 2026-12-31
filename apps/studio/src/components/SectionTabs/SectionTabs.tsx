import type { IconComponent } from '@intlayer/design-system/icons';
import { ScrollFade } from '@intlayer/design-system/scroll-fade';
import { TabSelector } from '@intlayer/design-system/tab-selector';
import type { ReactNode } from 'react';

export type SectionTab<TabKey extends string> = {
  key: TabKey;
  label: ReactNode;
  Icon: IconComponent;
};

type SectionTabsProps<TabKey extends string> = {
  tabs: SectionTab<TabKey>[];
  activeTab: TabKey;
  onTabChange?: (tab: TabKey) => void;
};

/** Underlined tabs of the sections of a page, shown one at a time. */
export const SectionTabs = <TabKey extends string>({
  tabs,
  activeTab,
  onTabChange,
}: SectionTabsProps<TabKey>) => (
  <ScrollFade
    orientation="horizontal"
    className="max-w-full min-w-0 [scrollbar-width:none]"
  >
    <TabSelector
      selectedChoice={activeTab}
      tabs={tabs.map(({ key, label, Icon }) => (
        <button
          key={key}
          type="button"
          data-active={activeTab === key}
          onClick={() => onTabChange?.(key)}
          className="flex cursor-pointer items-center gap-2 rounded-md px-3 py-3 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-text/40"
        >
          <Icon className="size-4 shrink-0" aria-hidden />
          <span>{label}</span>
        </button>
      ))}
      hoverable
      indicator="underline"
      color="text"
      className="h-auto w-max"
    />
  </ScrollFade>
);
