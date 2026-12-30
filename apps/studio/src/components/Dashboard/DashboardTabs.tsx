import { Button } from '@intlayer/design-system/button';
import type { IconComponent } from '@intlayer/design-system/icons';
import { ScrollFade } from '@intlayer/design-system/scroll-fade';
import { TabSelector } from '@intlayer/design-system/tab-selector';
import type { ReactNode } from 'react';

export type DashboardTab<Value extends string> = {
  value: Value;
  label: ReactNode & { value: string };
  icon: IconComponent;
};

type DashboardTabsProps<Value extends string> = {
  tabs: DashboardTab<Value>[];
  selected: Value;
  onSelect: (value: Value) => void;
};

/** Section tabs shown at the top of a dashboard page, under its title. */
export const DashboardTabs = <Value extends string>({
  tabs,
  selected,
  onSelect,
}: DashboardTabsProps<Value>) => (
  <ScrollFade
    orientation="horizontal"
    className="flex w-full shrink-0 py-3 pe-3 max-md:ps-3"
  >
    <TabSelector
      className="ms-auto w-auto"
      selectedChoice={selected}
      tabs={tabs.map(({ label, value, icon }) => (
        <Button
          key={value}
          label={label.value}
          Icon={icon}
          variant="invisible-link"
          color="text"
          onClick={() => onSelect(value)}
          type="button"
          className="px-1 text-text"
        >
          {label}
        </Button>
      ))}
      hoverable
      color="text"
      orientation="horizontal"
    />
  </ScrollFade>
);
