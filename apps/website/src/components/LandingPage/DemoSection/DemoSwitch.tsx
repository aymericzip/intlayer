import {
  SwitchSelector,
  type SwitchSelectorChoice,
} from '@intlayer/design-system/switch-selector';
import type { ReactNode } from 'react';

type DemoSwitchOption<TValue extends string> = {
  value: TValue;
  label: ReactNode;
  /** Icon or logo shown before the label. */
  icon?: ReactNode;
};

type DemoSwitchProps<TValue extends string> = {
  /** Accessible name of the switch. */
  label: string;
  options: DemoSwitchOption<TValue>[];
  value: TValue;
  onChange: (value: TValue) => void;
};

/** Squircle switch of the demo toolbar. */
export const DemoSwitch = <TValue extends string>({
  label,
  options,
  value,
  onChange,
}: DemoSwitchProps<TValue>) => (
  <SwitchSelector<TValue>
    aria-label={label}
    className="h-9 rounded-xl border border-neutral/30 bg-card/50 p-0.5 [corner-shape:squircle] supports-[corner-shape:squircle]:rounded-2xl"
    itemClassName="flex h-full items-center justify-center gap-2 rounded-lg px-3 py-0"
    indicatorClassName="rounded-lg [corner-shape:squircle] supports-[corner-shape:squircle]:rounded-xl"
    choices={options.map((option): SwitchSelectorChoice<TValue> => ({
      value: option.value,
      content: (
        <>
          {option.icon}
          {option.label}
        </>
      ),
    }))}
    value={value}
    onChange={onChange}
    color="text"
    size="sm"
  />
);
