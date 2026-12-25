'use client';

import { cn } from '@utils/cn';
import type { LucideIcon } from 'lucide-react';
import { SwitchSelector, type SwitchSelectorChoice } from './SwitchSelector';

/** One view of a `ViewSwitch`: shown as an icon, named by its label in a popover. */
export type ViewSwitchOption<TView extends string> = Omit<
  SwitchSelectorChoice<TView>,
  'content' | 'hint'
> & {
  label: string;
  Icon: LucideIcon;
};

export type ViewSwitchProps<TView extends string> = {
  /** Name of the switch. */
  label: string;
  options: ViewSwitchOption<TView>[];
  value: TView;
  onChange: (view: TView) => void;
  className?: string;
};

/** Icon switch between the views of a same content, in the toolbars. */
export const ViewSwitch = <TView extends string>({
  label,
  options,
  value,
  onChange,
  className,
}: ViewSwitchProps<TView>) => (
  <SwitchSelector<TView>
    aria-label={label}
    className={cn(
      'h-9 rounded-xl border border-neutral/30 bg-card/50 p-0.5 [corner-shape:squircle] supports-[corner-shape:squircle]:rounded-2xl',
      className
    )}
    itemClassName="flex h-full items-center justify-center rounded-lg px-3 py-0"
    indicatorClassName="rounded-lg [corner-shape:squircle] supports-[corner-shape:squircle]:rounded-xl"
    choices={options.map(({ label: viewLabel, Icon, ...choice }) => ({
      ...choice,
      content: <Icon className="size-4" aria-hidden />,
      'aria-label': viewLabel,
      hint: viewLabel,
    }))}
    value={value}
    onChange={onChange}
    color="text"
    size="sm"
  />
);
