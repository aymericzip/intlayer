import { SwitchSelector } from '@intlayer/design-system/switch-selector';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import {
  type FlagValues,
  getFlagValue,
  SHOP_FLAG_KEYS,
} from '~/components/ProductStory/studio/flagSample';

/** Flags of the sample shop, each with its switch. */
export const FlagsVisual: FC = () => {
  const { onLabel, offLabel, flagDescriptions } = useIntlayer('flags-studio');
  const [changes, setChanges] = useState<FlagValues>({});

  return (
    <ul className="divide-y divide-text/10">
      {SHOP_FLAG_KEYS.map((flagKey) => (
        <li
          key={flagKey}
          className="flex items-center justify-between gap-4 py-3 md:py-5"
        >
          <span className="flex min-w-0 flex-col gap-1">
            <span className="truncate font-mono text-sm">
              <bdi dir="ltr">{flagKey}</bdi>
            </span>
            <span className="text-xs text-muted-foreground">
              {flagDescriptions[flagKey]}
            </span>
          </span>
          <SwitchSelector
            size="xs"
            className="shrink-0"
            aria-label={flagKey}
            value={getFlagValue(flagKey, changes) === true}
            choices={[
              { content: offLabel.value, value: false },
              { content: onLabel.value, value: true },
            ]}
            onChange={(value: boolean) =>
              setChanges((current) => ({ ...current, [flagKey]: value }))
            }
          />
        </li>
      ))}
    </ul>
  );
};
