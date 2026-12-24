import { Button } from '@intlayer/design-system/button';
import type { FC, ReactNode } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { STORY_FLAG_KEY } from './flagSample';
import { PanelHeader } from './PanelHeader';

type RuleCardProps = {
  title: ReactNode;
  audience: ReactNode;
  children?: ReactNode;
};

const RuleCard: FC<RuleCardProps> = ({ title, audience, children }) => {
  const { servesLabel, onLabel } = useIntlayer('flags-studio');

  return (
    <div className="flex flex-col gap-2 rounded-xl border border-neutral/20 p-3 md:gap-3">
      <span className="font-medium">{title}</span>
      <span className="text-xs text-muted-foreground">{audience}</span>
      {children}
      <span className="flex items-center justify-between border-t border-neutral/20 pt-2.5 text-xs max-md:hidden">
        <span className="text-muted-foreground">{servesLabel}</span>
        <span className="font-medium">{onLabel}</span>
      </span>
    </div>
  );
};

type FlagRulesProps = {
  /** Share of the audience the rollout reaches, from 0 to 100. */
  percentage: number;
  onChangePercentage: (percentage: number) => void;
  onSave: () => void;
  onClose: () => void;
};

/** Rules deciding who gets the new value first. */
export const FlagRules: FC<FlagRulesProps> = ({
  percentage,
  onChangePercentage,
  onSave,
  onClose,
}) => {
  const { locale } = useLocale();
  const {
    targetTitle,
    targetAudience,
    rolloutTitle,
    rolloutAudience,
    saveRules,
  } = useIntlayer('flags-studio');

  return (
    <>
      <PanelHeader onClose={onClose} className="font-mono">
        {STORY_FLAG_KEY}
      </PanelHeader>
      <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-hidden p-3 md:gap-3 md:p-4">
        <RuleCard title={targetTitle} audience={targetAudience} />
        <RuleCard title={rolloutTitle} audience={rolloutAudience}>
          <span className="flex items-center gap-3">
            <input
              type="range"
              min={0}
              max={100}
              aria-label={rolloutTitle.value}
              value={percentage}
              onChange={({ target }) => onChangePercentage(+target.value)}
              className="h-5 min-w-0 flex-1 cursor-pointer accent-text"
            />
            <span className="w-11 text-end text-xs font-medium tabular-nums">
              {new Intl.NumberFormat(locale, { style: 'percent' }).format(
                percentage / 100
              )}
            </span>
          </span>
        </RuleCard>
        <Button
          label={saveRules.value}
          color="text"
          size="md"
          isFullWidth
          onClick={onSave}
          className="mt-auto"
        >
          {saveRules}
        </Button>
      </div>
    </>
  );
};
