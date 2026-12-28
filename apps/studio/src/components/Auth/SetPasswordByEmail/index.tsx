import { useAskResetPassword, useUser } from '@intlayer/design-system/api';
import { MagneticButton } from '@intlayer/design-system/button';
import { ModalActions } from '@intlayer/design-system/modal';
import { App_Auth_ResetPassword_Path } from '@intlayer/design-system/routes';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { getAuthCallbackUrl } from '#utils/getAuthCallbackUrl';
import { EmailAddress, ResendButton } from '../CheckInbox';

/** Sends an account without password a link to set its first one. */
export const SetPasswordByEmail: FC = () => {
  const { user } = useUser();
  const { mutateAsync: askResetPassword, isPending } = useAskResetPassword();
  const { description, sendLink } = useIntlayer('set-password-by-email');
  const { resetSentTo, spamHint } = useIntlayer('check-inbox');
  const [isSent, setIsSent] = useState(false);

  if (!user) return null;

  const handleSend = async () => {
    const result = await askResetPassword({
      email: user.email,
      redirectTo: getAuthCallbackUrl(App_Auth_ResetPassword_Path),
    });

    if (!result.error) setIsSent(true);
  };

  const email = <EmailAddress>{user.email}</EmailAddress>;

  if (isSent) {
    return (
      <div className="flex flex-col gap-4">
        <p role="status" className="text-sm text-neutral">
          {resetSentTo({ email })} {spamHint}
        </p>
        <ResendButton onResend={handleSend} isLoading={isPending} />
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      <p className="text-sm text-neutral">{description({ email })}</p>
      <ModalActions>
        <MagneticButton
          color="text"
          label={sendLink.value}
          isLoading={isPending}
          onClick={handleSend}
        >
          {sendLink}
        </MagneticButton>
      </ModalActions>
    </div>
  );
};
