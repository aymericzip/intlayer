import { useGetAICredits } from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { DropDown } from '@intlayer/design-system/drop-down';
import {
  App_Dashboard_AI_Usage_Path,
  App_Pricing_Path,
} from '@intlayer/design-system/routes';
import { BarChart3, ChevronsUp, Sparkles } from 'lucide-react';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { QuotaRing } from '#components/QuotaRing/QuotaRing';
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

const DROPDOWN_IDENTIFIER = 'ai-credits-quota';

/**
 * Navbar quota indicator: a usage ring; hovering it opens a panel split into
 * the plan credits and the project's own AI key ("Personal usage").
 */
export const AICreditsQuotaDropdown: FC = () => {
  const { title, quotaTriggerLabel, upgradeButton, usageDetailsButton } =
    useIntlayer('organization-ai-credits');
  const { planTitle } = useIntlayer('ai-usage-sections');
  const { data: aiCreditsResponse } = useGetAICredits();
  const ownAIKey = useProjectOwnAIKey();
  const navigate = useLocalizedNavigate();

  const balance = aiCreditsResponse?.data;

  if (!balance) return null;

  const isTopPlan =
    balance.planType === 'ENTERPRISE' || balance.planType === 'LIFETIME';

  return (
    <DropDown identifier={DROPDOWN_IDENTIFIER}>
      <DropDown.Trigger
        identifier={DROPDOWN_IDENTIFIER}
        label={
          balance.hasCreditAllowance ? quotaTriggerLabel.value : title.value
        }
        variant="hoverable"
        color="text"
        size="icon-md"
      >
        {balance.hasCreditAllowance ? (
          <QuotaRing
            usageRatio={getUsageRatio(balance)}
            warningRatio={WARNING_USAGE_RATIO}
          />
        ) : (
          <Sparkles className="size-4" />
        )}
      </DropDown.Trigger>

      <DropDown.Panel
        identifier={DROPDOWN_IDENTIFIER}
        align="end"
        isOverable
        isFocusable
      >
        <Container
          padding="lg"
          transparency="none"
          roundedSize="2xl"
          className="w-80 max-w-[calc(100vw-2rem)] gap-8 border border-text/10"
        >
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
        </Container>
      </DropDown.Panel>
    </DropDown>
  );
};
