import type { AICreditBalance } from '@intlayer/backend-contract/ai';
import type { ProjectConfiguration } from '@intlayer/backend-contract/project';
import {
  usePushProjectConfiguration,
  useSession,
} from '@intlayer/design-system/api';
import { SwitchSelector } from '@intlayer/design-system/switch-selector';
import { cn } from '@intlayer/design-system/utils';
import type { FC, ReactNode } from 'react';
import { useIntlayer } from 'react-intlayer';
import { isSettingsAdmin } from '#components/Dashboard/SettingsSectionLayout/settingsSections';
import { AIConfigurationDetails } from './AIConfigurationDetails';
import { AIModelUsageList } from './AIModelUsageList';

type AIUsageSectionProps = {
  title: ReactNode;
  /** Rendered at the end of the title row (e.g. a switch). */
  action?: ReactNode;
  children: ReactNode;
};

/** Titled block of the AI credits panels ("Plan", "Personal usage"). */
export const AIUsageSection: FC<AIUsageSectionProps> = ({
  title,
  action,
  children,
}) => (
  <section className="flex flex-col gap-5">
    <div className="flex items-center justify-between gap-3 border-b border-neutral/20 pb-2">
      <h4 className="text-sm font-medium text-text">{title}</h4>
      {action}
    </div>
    {children}
  </section>
);

/** State of the session project's own AI key and the switch pausing it. */
export type ProjectOwnAIKeyState = {
  /** The project configured its own AI key. */
  hasOwnKey: boolean;
  /** AI calls run on the own key (missing flag means enabled). */
  isOwnKeyEnabled: boolean;
  /** The session may change the project configuration. */
  canToggleOwnKey: boolean;
  isUpdating: boolean;
  setOwnKeyEnabled: (isEnabled: boolean) => void;
  /** An empty model falls back on the default one of the provider. */
  setModel: (model: string, onSaved: () => void) => void;
};

/**
 * Reads and updates the own AI key of the session project: its switch
 * (`configuration.ai.isOwnAPIKeyEnabled`) and its model. The stored key is preserved: the masked one is never sent back.
 */
export const useProjectOwnAIKey = (): ProjectOwnAIKeyState => {
  const { session } = useSession();
  const { mutate: pushProjectConfiguration, isPending: isUpdating } =
    usePushProjectConfiguration();

  const projectConfiguration = session?.project?.configuration as
    | ProjectConfiguration
    | undefined;
  const aiConfiguration = projectConfiguration?.ai;

  const updateAIConfiguration = (
    changes: Partial<NonNullable<ProjectConfiguration['ai']>>,
    onSuccess?: () => void
  ) => {
    if (!projectConfiguration) return;

    pushProjectConfiguration(
      {
        ...projectConfiguration,
        ai: { ...aiConfiguration, ...changes, apiKey: undefined },
      },
      { onSuccess }
    );
  };

  return {
    hasOwnKey: Boolean(
      aiConfiguration?.apiKeyConfigured || aiConfiguration?.apiKey
    ),
    isOwnKeyEnabled: aiConfiguration?.isOwnAPIKeyEnabled !== false,
    canToggleOwnKey: isSettingsAdmin('project', session?.roles),
    isUpdating,
    setOwnKeyEnabled: (isEnabled) =>
      updateAIConfiguration({ isOwnAPIKeyEnabled: isEnabled }),
    setModel: (model, onSaved) =>
      updateAIConfiguration({ model: model.trim() || undefined }, onSaved),
  };
};

type PersonalAIUsageSectionProps = {
  balance: AICreditBalance;
  /**
   * Shows the switch pausing the own key. Only meaningful when plan credits
   * exist to fall back on.
   */
  isToggleVisible: boolean;
  ownAIKey: ProjectOwnAIKeyState;
};

/**
 * Project's own AI configuration and the usage billed on it, with an
 * optional switch to fall back on the plan credits.
 */
export const PersonalAIUsageSection: FC<PersonalAIUsageSectionProps> = ({
  balance,
  isToggleVisible,
  ownAIKey,
}) => {
  const {
    personalUsageTitle,
    personalUsageToggleLabel,
    personalUsageEnabledDescription,
    personalUsageDisabledDescription,
  } = useIntlayer('ai-usage-sections');

  const isOwnKeyActive = !isToggleVisible || ownAIKey.isOwnKeyEnabled;

  return (
    <AIUsageSection
      title={personalUsageTitle}
      action={
        isToggleVisible && (
          <span title={personalUsageToggleLabel.value}>
            <SwitchSelector
              value={ownAIKey.isOwnKeyEnabled}
              onChange={ownAIKey.setOwnKeyEnabled}
              disabled={!ownAIKey.canToggleOwnKey || ownAIKey.isUpdating}
              color="text"
              size="xs"
            />
          </span>
        )
      }
    >
      {isToggleVisible && (
        <p className="text-sm text-neutral">
          {ownAIKey.isOwnKeyEnabled
            ? personalUsageEnabledDescription
            : personalUsageDisabledDescription}
        </p>
      )}

      <div
        className={cn(
          'flex flex-col gap-5 transition-opacity',
          !isOwnKeyActive && 'opacity-50'
        )}
      >
        <AIConfigurationDetails ownAIKey={ownAIKey} />

        <AIModelUsageList balance={balance} keyFilter="own" />
      </div>
    </AIUsageSection>
  );
};
