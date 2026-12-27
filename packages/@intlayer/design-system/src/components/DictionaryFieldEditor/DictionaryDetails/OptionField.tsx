'use client';

import { Info, type IconComponent, Pencil } from '@components/Icons';
import { PopoverHint } from '@components/Popover';
import { Select } from '@components/Select';
import type { ReactNode } from 'react';

export type OptionFieldOption<Value extends string> = {
  value: Value;
  label: string;
  Icon: IconComponent;
  /** What the option does, detailed in the popover of the field. */
  explanation?: ReactNode;
  isDisabled?: boolean;
};

export type OptionFieldProps<Value extends string> = {
  label: string;
  /** What the field does, shown first in the popover. */
  description: ReactNode;
  options: OptionFieldOption<Value>[];
  /** Closing remark of the popover. */
  note?: ReactNode;
  value: Value;
  onValueChange: (value: Value) => void;
  editLabel: string;
};

type OptionLabelProps = Pick<OptionFieldOption<string>, 'label' | 'Icon'>;

/** Icon and name of an option. */
const OptionLabel = ({ label, Icon }: OptionLabelProps) => (
  <span className="inline-flex items-center gap-1.5">
    <Icon className="size-4 shrink-0" aria-hidden />
    {label}
  </span>
);

/**
 * Shows the current option as text, with an edit button opening the list of
 * options and an info icon explaining them.
 */
export const OptionField = <Value extends string>({
  label,
  description,
  options,
  note,
  value,
  onValueChange,
  editLabel,
}: OptionFieldProps<Value>) => {
  const currentOption = options.find((option) => option.value === value);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2 text-sm leading-tight font-medium">
        <span>{label}</span>
        <PopoverHint
          panelClassName="max-w-sm"
          hint={
            <div className="flex flex-col gap-2 font-normal">
              <p>{description}</p>
              <dl className="flex flex-col gap-2">
                {options
                  .filter(({ explanation }) => explanation)
                  .map((option) => (
                    <div key={option.value}>
                      <dt className="font-medium">
                        <OptionLabel {...option} />
                      </dt>
                      <dd className="text-neutral">{option.explanation}</dd>
                    </div>
                  ))}
              </dl>
              {note && <p>{note}</p>}
            </div>
          }
        >
          <button
            type="button"
            aria-label={label}
            className="cursor-help rounded-full text-neutral hover:text-text"
          >
            <Info className="size-4" aria-hidden />
          </button>
        </PopoverHint>
      </div>

      <div className="flex min-h-9 items-center gap-3 text-sm">
        {currentOption && <OptionLabel {...currentOption} />}
        <Select
          value={value}
          onValueChange={(nextValue) => onValueChange(nextValue as Value)}
        >
          <Select.Trigger
            aria-label={`${editLabel} - ${label}`}
            // A text button instead of a field: the value is shown beside it
            className="w-auto gap-1.5 border-0 bg-transparent px-3 py-1 text-sm font-medium shadow-none ring-0 hover:bg-text/10 [&>svg:last-child]:hidden"
          >
            <Pencil className="size-3.5 shrink-0" aria-hidden />
            <span>{editLabel}</span>
          </Select.Trigger>
          <Select.Content>
            {options.map((option) => (
              <Select.Item
                key={option.value}
                value={option.value}
                textValue={option.label}
                disabled={option.isDisabled}
              >
                <OptionLabel {...option} />
              </Select.Item>
            ))}
          </Select.Content>
        </Select>
      </div>
    </div>
  );
};
