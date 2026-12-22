import { useGetAICredits } from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import {
  App_Dashboard_AI_Usage_Path,
  App_Pricing_Path,
} from '@intlayer/design-system/routes';
import { BarChart3, ChevronsUp, Sparkles } from 'lucide-react';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useLocalizedNavigate } from '#hooks/useLocalizedNavigate.ts';
import {
  AICreditGauge,
  getUsageRatio,
  WARNING_USAGE_RATIO,
} from './AICreditGauge';
import { AIModelUsageList } from './AIModelUsageList';
import {
  AIUsageSection,
  PersonalAIUsageSection,
  useProjectOwnAIKey,
} from './AIUsageSections';

/**
 * AI credits part of the navbar usage panel: the plan credits and the
 * project's own AI key ("Personal usage").
 */
export const AICreditsQuotaSection: FC = () => {
  const { title, upgradeButton, usageDetailsButton } = useIntlayer(
    'organization-ai-credits'
  );
  const { planTitle } = useIntlayer('ai-usage-sections');
  const { data: aiCreditsResponse } = useGetAICredits();
  const ownAIKey = useProjectOwnAIKey();
  const navigate = useLocalizedNavigate();

  const balance = aiCreditsResponse?.data;

  if (!balance) return null;

  const isTopPlan =
    balance.planType === 'ENTERPRISE' || balance.planType === 'LIFETIME';

  return (
    <div className="flex flex-col gap-8">
      <span className="flex items-center gap-2 font-semibold">
        <Sparkles className="size-4" />
        {title}
      </span>

      {balance.hasCreditAllowance && (
        <AIUsageSection title={planTitle}>
          <AICreditGauge balance={balance} />

          <AIModelUsageList balance={balance} keyFilter="intlayer" />

          <div className="flex flex-col gap-2">
            {!isTopPlan && (
              <Button
                label={upgradeButton.label.value}
                color="text"
                Icon={ChevronsUp}
                isFullWidth
                onClick={() => navigate({ to: App_Pricing_Path })}
              >
                {upgradeButton.text}
              </Button>
            )}
            <Button
              label={usageDetailsButton.label.value}
              color="text"
              variant="outline"
              Icon={BarChart3}
              isFullWidth
              onClick={() => navigate({ to: App_Dashboard_AI_Usage_Path })}
            >
              {usageDetailsButton.text}
            </Button>
          </div>
        </AIUsageSection>
      )}

      {(ownAIKey.hasOwnKey || !balance.hasCreditAllowance) && (
        <PersonalAIUsageSection
          balance={balance}
          isToggleVisible={balance.hasCreditAllowance && ownAIKey.hasOwnKey}
          ownAIKey={ownAIKey}
        />
      )}
    </div>
  );
};
