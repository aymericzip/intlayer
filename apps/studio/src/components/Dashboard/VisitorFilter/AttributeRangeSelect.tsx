import type { AttributeBracket } from '@intlayer/backend-contract/analytics';
import { Checkbox } from '@intlayer/design-system/input';
import { Select } from '@intlayer/design-system/select';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useNumber } from 'react-intlayer/format';
import type { AttributeRange } from './visitorFilterUtils';

/** Choice of a limit left open: an item cannot be empty. */
const NO_LIMIT = 'none';

type LimitSelectProps = {
  label: string;
  limit: number | undefined;
  options: number[];
  onLimitChange: (limit: number | undefined) => void;
};

/** One end of a range. */
const LimitSelect: FC<LimitSelectProps> = ({
  label,
  limit,
  options,
  onLimitChange,
}) => {
  const { noLimit } = useIntlayer('visitor-filter');
  const formatNumber = useNumber();

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-2">
      <span className="text-xs text-neutral">{label}</span>
      <Select
        value={limit === undefined ? NO_LIMIT : String(limit)}
        onValueChange={(value) =>
          onLimitChange(value === NO_LIMIT ? undefined : Number(value))
        }
      >
        <Select.Trigger aria-label={label}>
          <Select.Value />
        </Select.Trigger>
        <Select.Content>
          <Select.Item value={NO_LIMIT}>{noLimit}</Select.Item>
          {options.map((option) => (
            <Select.Item key={option} value={String(option)}>
              {formatNumber(option)}
            </Select.Item>
          ))}
        </Select.Content>
      </Select>
    </div>
  );
};

type AttributeRangeSelectProps = {
  /** Prefix of the checkbox id, unique on the page. */
  name: string;
  brackets: AttributeBracket[];
  range: AttributeRange;
  onRangeChange: (range: AttributeRange) => void;
  /** Whether the users without the attribute are selected. */
  isNotSetSelected: boolean;
  onNotSetToggle: () => void;
};

/** Filters the visitors by a number, such as their age, between two limits. */
export const AttributeRangeSelect: FC<AttributeRangeSelectProps> = ({
  name,
  brackets,
  range,
  onRangeChange,
  isNotSetSelected,
  onNotSetToggle,
}) => {
  const { maximum, minimum, notSet } = useIntlayer('visitor-filter');
  const { from, to } = range;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-3">
        <LimitSelect
          label={minimum.value}
          limit={from}
          // The first bracket has no minimum, the last one no maximum
          options={brackets
            .slice(1)
            .map((bracket) => bracket.from)
            .filter((option) => to === undefined || option <= to)}
          onLimitChange={(nextFrom) => onRangeChange({ from: nextFrom, to })}
        />
        <LimitSelect
          label={maximum.value}
          limit={to}
          options={brackets
            .flatMap((bracket) => bracket.to ?? [])
            .filter((option) => from === undefined || option >= from)}
          onLimitChange={(nextTo) => onRangeChange({ from, to: nextTo })}
        />
      </div>
      <Checkbox
        id={`${name}-not-set`}
        name={`${name}-not-set`}
        size="sm"
        color="text"
        checked={isNotSetSelected}
        onChange={onNotSetToggle}
        label={notSet}
        labelClassName="font-normal px-2 py-1"
      />
    </div>
  );
};
