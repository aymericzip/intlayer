import type { FlagAPI } from '@intlayer/backend-contract/flag';
import { Select } from '@intlayer/design-system/select';
import { SwitchSelector } from '@intlayer/design-system/switch-selector';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';

type FlagValueControlProps = {
  flag: FlagAPI;
  /** Value shown: the one being saved while the request runs. */
  value: FlagAPI['value'];
  disabled: boolean;
  onChange: (value: FlagAPI['value']) => void;
};

/** On/off switch for a boolean flag, list of declared values for a string. */
export const FlagValueControl: FC<FlagValueControlProps> = ({
  flag,
  value,
  disabled,
  onChange,
}) => {
  const { list } = useIntlayer('flags-dashboard');
  const accessibleLabel = list.valueOf({ key: flag.key }).value;

  if (flag.type === 'boolean') {
    return (
      <SwitchSelector
        choices={[
          { content: list.off, value: false },
          { content: list.on, value: true },
        ]}
        value={value === true}
        onChange={(checked: boolean) => onChange(checked)}
        disabled={disabled}
        size="sm"
        aria-label={accessibleLabel}
      />
    );
  }

  return (
    <Select
      value={String(value)}
      onValueChange={(selected) => onChange(selected)}
      disabled={disabled}
    >
      <Select.Trigger aria-label={accessibleLabel} className="w-40">
        <Select.Value />
      </Select.Trigger>
      <Select.Content>
        {(flag.values ?? []).map((allowedValue) => (
          <Select.Item key={allowedValue} value={allowedValue}>
            <span dir="ltr">{allowedValue}</span>
          </Select.Item>
        ))}
      </Select.Content>
    </Select>
  );
};
