import { useSignInPasskey } from '@intlayer/design-system/api';
import { MagneticButton } from '@intlayer/design-system/button';
import { KeyRound as Key } from '@intlayer/design-system/icons';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useAuthNavigation } from '#hooks/useAuthNavigation';
import { LastUsedIndicator } from '../LastUsedIndicator';

type PassKeyButtonProps = {
  callbackUrl?: string;
};

export const PasskeyButton: FC<PassKeyButtonProps> = ({ callbackUrl }) => {
  const { completeSignIn } = useAuthNavigation(callbackUrl);
  const { mutateAsync: signInPasskey, isPending } = useSignInPasskey();
  const { text, ariaLabel } = useIntlayer('passkey-button');

  const handleSignIn = async () => {
    const result = await signInPasskey({ autoFill: false });

    // better-auth resolves on failure: a cancelled prompt must stay here
    if (!result?.error) await completeSignIn();
  };

  return (
    <LastUsedIndicator method="passkey">
      <MagneticButton
        variant="fade"
        color="text"
        isFullWidth
        textAlign="center"
        Icon={Key}
        label={ariaLabel.value}
        onClick={handleSignIn}
        isLoading={isPending}
      >
        {text}
      </MagneticButton>
    </LastUsedIndicator>
  );
};
