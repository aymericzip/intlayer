import {
  useGetAICredits,
  useGetOrganizationStorage,
} from '@intlayer/design-system/api';
import { Container } from '@intlayer/design-system/container';
import { DropDown } from '@intlayer/design-system/drop-down';
import { Sparkles } from '@intlayer/design-system/icons';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import {
  getUsageRatio,
  WARNING_USAGE_RATIO,
} from '#components/AICredits/AICreditGauge';
import { AICreditsQuotaSection } from '#components/AICredits/AICreditsQuotaSection';
import { StorageQuotaSection } from '#components/Database/StorageQuotaSection';
import {
  getCountedStorageBytes,
  STORAGE_WARNING_RATIO,
} from '#components/Database/utils/storage';
import { QuotaRing } from '#components/QuotaRing/QuotaRing';
import { IS_SELF_HOSTED } from '#utils/selfHosted';

const DROPDOWN_IDENTIFIER = 'usage-quota';

/**
 * Navbar usage indicator: one trigger with two concentric rings (AI credits
 * outside, storage inside); hovering it opens a panel with both sections.
 */
export const UsageQuotaDropdown: FC = () => {
  const { quotaTriggerLabel } = useIntlayer('organization-ai-credits');
  const { data: aiCreditsResponse } = useGetAICredits();
  const { data: storageResponse } = useGetOrganizationStorage({
    enabled: !IS_SELF_HOSTED,
  });

  const balance = aiCreditsResponse?.data;
  const storage = IS_SELF_HOSTED ? undefined : storageResponse?.data;

  if (!balance && !storage) return null;

  const hasStorageLimit =
    !!storage && storage.limitBytes !== null && storage.limitBytes > 0;

  const aiRing = balance?.hasCreditAllowance
    ? {
        usageRatio: getUsageRatio(balance),
        warningRatio: WARNING_USAGE_RATIO,
      }
    : undefined;

  const storageRing =
    storage && hasStorageLimit
      ? {
          usageRatio: Math.min(
            1,
            getCountedStorageBytes(storage) / (storage.limitBytes ?? 1)
          ),
          warningRatio: STORAGE_WARNING_RATIO,
        }
      : undefined;

  const outerRing = aiRing ?? storageRing;
  const innerRing = aiRing ? storageRing : undefined;

  return (
    <DropDown identifier={DROPDOWN_IDENTIFIER}>
      <DropDown.Trigger
        identifier={DROPDOWN_IDENTIFIER}
        label={quotaTriggerLabel.value}
        variant="hoverable"
        color="text"
        size="icon-md"
      >
        {outerRing ? (
          <QuotaRing outer={outerRing} inner={innerRing} />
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
          <AICreditsQuotaSection />
          {!IS_SELF_HOSTED && (
            <>
              <hr className="border-neutral/20" />
              <StorageQuotaSection />
            </>
          )}
        </Container>
      </DropDown.Panel>
    </DropDown>
  );
};
