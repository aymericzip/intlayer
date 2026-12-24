import { SwitchSelector } from '@intlayer/design-system/switch-selector';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { GuideCard } from '../GuideCard';
import { Highlighted } from '../Highlighted';

/** Translations filled as soon as a dictionary changes. */
export const AutoFillPage: FC = () => {
  const { autoFill: labels, profile } = useIntlayer('studio-guide');
  const [isEnabled, setIsEnabled] = useState(false);

  return (
    <GuideCard title={labels.title}>
      <div className="flex items-center gap-4">
        <span className="flex flex-1 flex-col gap-1">
          <span className="text-sm font-medium">{labels.label}</span>
          <span className="text-xs leading-relaxed text-muted-foreground">
            {labels.description}
          </span>
        </span>
        <Highlighted id="auto-fill" className="rounded-full">
          <SwitchSelector
            size="xs"
            aria-label={labels.label.value}
            value={isEnabled}
            choices={[
              { content: profile.disabled.value, value: false },
              { content: profile.enabled.value, value: true },
            ]}
            onChange={(value: boolean) => setIsEnabled(value)}
          />
        </Highlighted>
      </div>
    </GuideCard>
  );
};
