'use client';

import { Button } from '@components/Button';
import { PopoverHint } from '@components/Popover';
import { Info, Pencil } from 'lucide-react';
import { type FC, type ReactNode, useState } from 'react';

/** Explanation of one option of a field, e.g. `Static: bundled with…`. */
export type OptionExplanation = {
  name: string;
  explanation: ReactNode;
};

type OptionFieldLabelProps = {
  label: string;
  /** What the field does, shown first in the popover. */
  description: ReactNode;
  /** What each option does. */
  options: OptionExplanation[];
  /** Closing remark of the popover. */
  note?: ReactNode;
};

/** Label of a field, with an info icon detailing its options on hover. */
export const OptionFieldLabel: FC<OptionFieldLabelProps> = ({
  label,
  description,
  options,
  note,
}) => (
  <div className="flex items-center gap-2 text-sm leading-tight font-medium">
    <span>{label}</span>
    <PopoverHint
      panelClassName="max-w-sm"
      hint={
        <div className="flex flex-col gap-2 font-normal">
          <p>{description}</p>
          <dl className="flex flex-col gap-2">
            {options.map(({ name, explanation }) => (
              <div key={name}>
                <dt className="font-medium">{name}</dt>
                <dd className="text-neutral">{explanation}</dd>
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
);

type EditableOptionFieldProps = OptionFieldLabelProps & {
  /** Name of the current option. */
  value: string;
  editLabel: string;
  /** Control replacing the value once editing. */
  children: ReactNode;
};

/** Shows the current option as text, and its control once asked to edit it. */
export const EditableOptionField: FC<EditableOptionFieldProps> = ({
  value,
  editLabel,
  children,
  ...labelProps
}) => {
  const [isEditing, setIsEditing] = useState(false);

  return (
    <div className="flex flex-col gap-2">
      <OptionFieldLabel {...labelProps} />
      {isEditing ? (
        children
      ) : (
        <div className="flex min-h-9 items-center gap-3">
          <span className="text-sm">{value}</span>
          <Button
            variant="hoverable"
            color="text"
            size="sm"
            Icon={Pencil}
            label={`${editLabel} - ${labelProps.label}`}
            onClick={() => setIsEditing(true)}
          >
            {editLabel}
          </Button>
        </div>
      )}
    </div>
  );
};
