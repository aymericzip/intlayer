'use client';

import { type IconComponent, Info } from '@components/Icons';
import { PopoverHint } from '@components/Popover';
import { Select } from '@components/Select';
import { type FC, type ReactNode, useId } from 'react';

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
};

type OptionLabelProps = Pick<OptionFieldOption<string>, 'label' | 'Icon'>;

/** Icon and name of an option. */
const OptionLabel = ({ label, Icon }: OptionLabelProps) => (
  <span className="inline-flex items-center gap-1.5">
    <Icon className="size-4 shrink-0" aria-hidden />
    {label}
  </span>
);

type FieldHeaderProps = {
  id?: string;
  label: string;
  /** Content of the popover opened by the info icon. */
  hint: ReactNode;
};

/** Label of a field, with an info icon explaining it. */
export const FieldHeader: FC<FieldHeaderProps> = ({ id, label, hint }) => (
  <div className="flex items-center gap-2 text-sm leading-tight font-medium">
    <span id={id}>{label}</span>
    <PopoverHint
      panelClassName="max-w-sm"
      hint={<div className="flex flex-col gap-2 font-normal">{hint}</div>}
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
);

/** Select field showing the current option, with an info icon explaining them. */
export const OptionField = <Value extends string>({
  label,
  description,
  options,
  note,
  value,
  onValueChange,
}: OptionFieldProps<Value>) => {
  const fieldId = useId();
  const labelId = `${fieldId}-label`;
  const valueId = `${fieldId}-value`;
  const currentOption = options.find((option) => option.value === value);

  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <FieldHeader
        id={labelId}
        label={label}
        hint={
          <>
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
          </>
        }
      />

      <Select
        value={value}
        onValueChange={(nextValue) => onValueChange(nextValue as Value)}
      >
        <Select.Trigger aria-labelledby={`${labelId} ${valueId}`}>
          <span id={valueId}>
            {currentOption && <OptionLabel {...currentOption} />}
          </span>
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
  );
};
