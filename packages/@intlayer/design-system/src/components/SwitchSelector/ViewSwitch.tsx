'use client';

import type { IconComponent } from '@components/Icons';
import { SwitchSelector, type SwitchSelectorChoice } from './SwitchSelector';

/** One view of a `ViewSwitch`: shown as an icon, named by its label in a popover. */
export type ViewSwitchOption<TView extends string> = Omit<
  SwitchSelectorChoice<TView>,
  'content' | 'hint'
> & {
  label: string;
  Icon: IconComponent;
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
    className={className}
    shape="squircle"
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
