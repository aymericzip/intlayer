import type {
  AICreditBalance,
  AICreditFeature,
} from '@intlayer/backend-contract/ai';
import { AnimatedNumber } from '@intlayer/design-system/animated-number';
import { useGetAICredits } from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { ChartColumn as BarChart3 } from '@intlayer/design-system/icons';
import { App_Dashboard_Projects_Path } from '@intlayer/design-system/routes';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useNumber } from 'react-intlayer/format';
import { SettingsHeader } from '#components/Dashboard/SettingsSectionLayout/SettingsHeader';
import { useLocalizedNavigate } from '#hooks/useLocalizedNavigate.ts';
import { AICreditGauge } from './AICreditGauge';
import { AICreditsSkeleton } from './AICreditSkeletons';
import { AIModelUsageList } from './AIModelUsageList';
import { PersonalAIUsageSection, useProjectOwnAIKey } from './AIUsageSections';

type FeatureUsageListProps = {
  balance: AICreditBalance;
};

const FeatureUsageList: FC<FeatureUsageListProps> = ({ balance }) => {
  const { breakdownTitle, noUsage, requests, features } = useIntlayer(
    'organization-ai-credits'
  );

  if (balance.usageByFeature.length === 0) {
    return <p className="text-sm text-neutral">{noUsage}</p>;
  }

  return (
    <div className="flex flex-col gap-2">
      <h4 className="text-sm font-medium text-text">{breakdownTitle}</h4>
      <ul className="flex flex-col gap-2">
        {balance.usageByFeature.map((featureUsage) => {
          const featureShare =
            balance.usedCredits > 0
              ? featureUsage.credits / balance.usedCredits
              : 0;

          return (
            <li key={featureUsage.feature} className="flex flex-col gap-1">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-text">
                  {features[featureUsage.feature as AICreditFeature]}
                </span>
                <span className="flex items-center gap-2 text-neutral">
                  <span>
                    {requests({
                      count: (
                        <AnimatedNumber value={featureUsage.requestCount} />
                      ),
                    })}
                  </span>
                  <span className="font-medium text-text tabular-nums">
                    <AnimatedNumber value={featureUsage.credits} />
                  </span>
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-neutral/10">
                <div
                  className="h-full min-w-1 rounded-full bg-text/60"
                  style={{ width: `${Math.round(featureShare * 100)}%` }}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

type AICreditsProps = {
  /** Show the link to the AI usage page; off on that page itself. */
  isUsageDetailsLinkVisible?: boolean;
};

/**
 * AI usage of the session organization: the plan credits (gauge, reset date,
 * per-feature breakdown) and the project's own AI key ("Personal usage").
 */
export const AICredits: FC<AICreditsProps> = ({
  isUsageDetailsLinkVisible = true,
}) => {
  const { title, ownKeyNote, usageDetailsButton } = useIntlayer(
    'organization-ai-credits'
  );
  const { data: aiCreditsResponse, isPending } = useGetAICredits();
  const ownAIKey = useProjectOwnAIKey();
  const formatNumber = useNumber();
  const navigate = useLocalizedNavigate();

  const balance = aiCreditsResponse?.data;

  return (
    <div className="flex w-full flex-col gap-6">
      <SettingsHeader
        title={title}
        actions={
          isUsageDetailsLinkVisible &&
          balance?.hasCreditAllowance && (
            <Button
              label={usageDetailsButton.label.value}
              color="text"
              variant="outline"
              size="sm"
              Icon={BarChart3}
              onClick={() =>
                navigate({ to: App_Dashboard_Projects_Path, hash: 'usage' })
              }
            >
              {usageDetailsButton.text}
            </Button>
          )
        }
      />

      {isPending && <AICreditsSkeleton />}

      {balance?.hasCreditAllowance && (
        <div className="flex flex-col gap-5">
          <AICreditGauge balance={balance} />

          <FeatureUsageList balance={balance} />

          <AIModelUsageList balance={balance} keyFilter="intlayer" />

          <p className="text-xs text-neutral">
            {ownKeyNote({ tokens: formatNumber(balance.tokensPerCredit) })}
          </p>
        </div>
      )}

      {balance && (ownAIKey.hasOwnKey || !balance.hasCreditAllowance) && (
        <PersonalAIUsageSection
          balance={balance}
          isToggleVisible={balance.hasCreditAllowance && ownAIKey.hasOwnKey}
          ownAIKey={ownAIKey}
        />
      )}
    </div>
  );
};
