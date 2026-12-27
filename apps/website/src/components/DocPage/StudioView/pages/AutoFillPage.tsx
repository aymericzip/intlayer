import { Button } from '@intlayer/design-system/button';
import { Save } from '@intlayer/design-system/icons';
import {
  SettingsActions,
  SettingsHeader,
  SettingsRow,
  SettingsRows,
} from '@intlayer/design-system/studio';
import { SwitchSelector } from '@intlayer/design-system/switch-selector';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { Highlighted } from '../Highlighted';

/** Translations filled as soon as a dictionary changes. */
export const AutoFillPage: FC = () => {
  const { autoFill: labels } = useIntlayer('studio-guide');
  const [savedValue, setSavedValue] = useState(false);
  const [isEnabled, setIsEnabled] = useState(false);

  return (
    <div className="flex w-full flex-col gap-6">
      <SettingsHeader title={labels.title} />
      <SettingsRows>
        <SettingsRow
          title={labels.label}
          description={labels.description}
          control={
            <Highlighted id="auto-fill" className="rounded-full">
              <SwitchSelector
                size="sm"
                color="text"
                aria-label={labels.label.value}
                value={isEnabled}
                onChange={(value: boolean) => setIsEnabled(value)}
              />
            </Highlighted>
          }
        />
      </SettingsRows>
      <SettingsActions>
        <Button
          label={labels.save.value}
          Icon={Save}
          color="text"
          disabled={isEnabled === savedValue}
          onClick={() => setSavedValue(isEnabled)}
        >
          {labels.save}
        </Button>
      </SettingsActions>
    </div>
  );
};
