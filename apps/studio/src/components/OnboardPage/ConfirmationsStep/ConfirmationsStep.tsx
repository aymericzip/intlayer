import { useUser } from '@intlayer/design-system/api';
import { MagneticButton } from '@intlayer/design-system/button';
import { App_Home_Path } from '@intlayer/design-system/routes';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useTracker } from 'react-intlayer/analytics';
import { AuthPanel } from '#components/Auth/AuthPanel';
import { useLocalizedNavigate } from '#hooks/useLocalizedNavigate.ts';

export const ConfirmationsStep: FC = () => {
  const { user } = useUser();
  const navigate = useLocalizedNavigate();
  const { track } = useTracker();
  const { confirmation, goToDashboardButton } =
    useIntlayer('confirmation-step');

  return (
    <AuthPanel
      glyph="check"
      title={confirmation.hiText.value.replace(
        '{name}',
        user?.name ?? user?.email ?? ''
      )}
      description={confirmation.description}
      isTitleFocused
    >
      <MagneticButton
        label={goToDashboardButton.label.value}
        color="text"
        onClick={() => {
          track('onboarding_completed');
          navigate({ to: App_Home_Path });
        }}
        isFullWidth
      >
        {goToDashboardButton.text}
      </MagneticButton>
    </AuthPanel>
  );
};
