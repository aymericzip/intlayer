import { Button } from '@intlayer/design-system/button';
import type { MotionValue } from 'framer-motion';
import { type FC, useEffect } from 'react';
import { useIntlayer } from 'react-intlayer';
import { InlineCommands } from '~/components/ProductLanding/InlineCommands';
import { ChatPanel } from './ChatPanel';
import { CheckoutPreview } from './CheckoutPreview';
import { FlagList } from './FlagList';
import { FlagRules } from './FlagRules';
import {
  type FlagKey,
  type FlagValues,
  getFlagValue,
  isShopFlag,
  STORY_FLAG_KEY,
} from './flagSample';
import { StudioDialog } from './StudioDialog';
import { StudioFrame, StudioView } from './StudioFrame';
import { useStoryCount, useStoryReached } from './useStoryCount';
import { useStoryOverrides } from './useStoryOverrides';

/** Share of the audience reached by the rollout of the story. */
const ROLLOUT_PERCENTAGE = 25;

/** Time to see the switch move before the shop opens, in milliseconds. */
const SHOP_DELAY = 700;

type PendingChange = { key: FlagKey; value: boolean | string };

type FlagsOverrides = {
  values: FlagValues;
  ruleCount: number;
  percentage: number;
  panel: 'rules' | 'chat' | 'none';
  isShopOpened: boolean;
  isShopRequested: boolean;
  /** Change waiting for its confirmation, `null` once answered. */
  pendingChange: PendingChange | null;
  isRequestSent: boolean;
  isApproved: boolean;
};

type FlagsStudioProps = {
  /** Position in the steps of the story, from 0 to 6. The IDE covers 0 and 1. */
  position: MotionValue<number>;
};

/**
 * Studio rebuilt in HTML with sample data, following the feature flags story:
 * a flag reaches a few visitors, then everyone, then is turned off.
 */
export const FlagsStudio: FC<FlagsStudioProps> = ({ position }) => {
  const {
    productionTitle,
    productionDescription,
    applyLabel,
    cancelLabel,
    conversation,
  } = useIntlayer('flags-studio');

  // 3. Some visitors get the new value first
  const isActive = useStoryReached(position, 2.4);
  const isRulesOpened = useStoryReached(position, 2.55);
  const percentage = useStoryCount(position, [2.65, 2.95], ROLLOUT_PERCENTAGE);

  // 4. Then everyone, once the change in production is confirmed
  const isConfirmOpened = useStoryReached(position, 3.45);
  const isTurnedOn = useStoryReached(position, 3.85);

  // 5. The app receives it
  const isPageOpened = useStoryReached(position, 4.5);
  const isPageUpdated = useStoryReached(position, 4.8);

  // 6. The assistant turns it off, rules included
  const isChatOpened = useStoryReached(position, 5.5);
  const typedLength = useStoryCount(
    position,
    [5.52, 5.75],
    conversation.request.value.length
  );
  const isRequestSent = useStoryReached(position, 5.8);
  const isTurnedOff = useStoryReached(position, 5.92);

  const [overrides, override] = useStoryOverrides<FlagsOverrides>(position);
  const values: FlagValues = {
    [STORY_FLAG_KEY]: isPageOpened ? isPageUpdated && !isTurnedOff : isTurnedOn,
    ...overrides.values,
  };
  const scenePanel = isRulesOpened && !isConfirmOpened ? 'rules' : 'none';
  const panel = overrides.panel ?? (isChatOpened ? 'chat' : scenePanel);
  const isShopVisible =
    overrides.isShopOpened ?? (isPageOpened && !isChatOpened);
  const isRemovedByAssistant = overrides.isApproved ?? isTurnedOff;

  // `null` once the visitor answered the confirmation of the story
  const scenePendingChange: PendingChange | null =
    isConfirmOpened && !isTurnedOn
      ? { key: STORY_FLAG_KEY, value: true }
      : null;
  const pendingChange =
    overrides.pendingChange === undefined
      ? scenePendingChange
      : overrides.pendingChange;

  const changeFlag = ({ key, value }: PendingChange) =>
    override({
      values: { ...overrides.values, [key]: value },
      pendingChange: null,
    });

  // Shows the flag changing in the list, then in the shop
  const { isShopRequested } = overrides;
  useEffect(() => {
    if (!isShopRequested) return;

    const timeout = setTimeout(
      () => override({ isShopRequested: false, isShopOpened: true }),
      SHOP_DELAY
    );

    return () => clearTimeout(timeout);
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- `override` only wraps a state setter
  }, [isShopRequested]);

  const applyPendingChange = () => {
    if (!pendingChange) return;

    changeFlag(pendingChange);
    override({ isShopRequested: isShopFlag(pendingChange.key), panel: 'none' });
  };

  const closePanel = () => override({ panel: 'none' });

  const renderPanel = () => {
    if (panel === 'chat') {
      return (
        <ChatPanel
          typedLength={
            overrides.panel === 'chat'
              ? conversation.request.value.length
              : typedLength
          }
          isSent={overrides.isRequestSent ?? isRequestSent}
          isApproved={isRemovedByAssistant}
          conversation={conversation}
          onSend={() => override({ isRequestSent: true })}
          onApprove={() =>
            override({
              isApproved: true,
              values: { ...overrides.values, [STORY_FLAG_KEY]: false },
              ruleCount: 0,
            })
          }
          onDecline={() => override({ isRequestSent: false })}
          onClose={closePanel}
        />
      );
    }
    return panel === 'rules' ? (
      <FlagRules
        percentage={
          overrides.percentage ??
          (isConfirmOpened || !isRulesOpened ? ROLLOUT_PERCENTAGE : percentage)
        }
        onChangePercentage={(nextPercentage) =>
          override({ percentage: nextPercentage })
        }
        onSave={() => override({ ruleCount: 2, panel: 'none' })}
        onClose={closePanel}
      />
    ) : undefined;
  };

  return (
    <StudioFrame
      activePage="flags"
      onNavigate={{
        flags: () => override({ isShopOpened: false, isShopRequested: false }),
      }}
      onToggleChat={() =>
        override({ panel: panel === 'chat' ? 'none' : 'chat' })
      }
      panel={renderPanel()}
      dialog={
        <StudioDialog isOpen={pendingChange !== null}>
          <span className="text-lg font-medium">{productionTitle}</span>
          <span className="text-muted-foreground">
            <InlineCommands>{productionDescription}</InlineCommands>
          </span>
          <span className="flex justify-end gap-2">
            <Button
              label={cancelLabel.value}
              variant="outline"
              color="text"
              size="md"
              onClick={() => override({ pendingChange: null })}
            >
              {cancelLabel}
            </Button>
            <Button
              label={applyLabel.value}
              color="text"
              size="md"
              onClick={applyPendingChange}
            >
              {applyLabel}
            </Button>
          </span>
        </StudioDialog>
      }
    >
      <StudioView isVisible={!isShopVisible}>
        <FlagList
          isActive={isActive}
          values={
            overrides.pendingChange
              ? {
                  ...values,
                  [overrides.pendingChange.key]: overrides.pendingChange.value,
                }
              : values
          }
          ruleCount={
            overrides.ruleCount ?? (isRulesOpened && !isTurnedOff ? 2 : 0)
          }
          onChange={(key, value) => override({ pendingChange: { key, value } })}
          onOpenRules={() => override({ panel: 'rules' })}
          onOpenShop={() => override({ isShopOpened: true, panel: 'none' })}
        />
      </StudioView>
      <StudioView isVisible={isShopVisible}>
        <CheckoutPreview
          flags={{
            'new-checkout': getFlagValue('new-checkout', values) === true,
            'express-delivery':
              getFlagValue('express-delivery', values) === true,
            'gift-cards': getFlagValue('gift-cards', values) === true,
          }}
          onChange={(key, value) => changeFlag({ key, value })}
        />
      </StudioView>
    </StudioFrame>
  );
};
