import type { UserAPI } from '@intlayer/backend-contract/user';
import { useAskResetPassword } from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { ConfirmModal } from '@intlayer/design-system/confirm-modal';
import { Container } from '@intlayer/design-system/container';
import { Mail } from '@intlayer/design-system/icons';
import { App_Auth_ResetPassword_Path } from '@intlayer/design-system/routes';
import { toast } from '@intlayer/design-system/toaster';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { getAuthCallbackUrl } from '#utils/getAuthCallbackUrl';

/** Lets an admin email a user the link to choose a new password. */
export const UserAccessActions: FC<{ user: UserAPI }> = ({ user }) => {
  const { resetPassword } = useIntlayer('user-access-actions');
  const [isConfirming, setIsConfirming] = useState(false);
  const { mutate: askResetPassword, isPending } = useAskResetPassword();

  // Failures are toasted by the query provider
  const handleResetPassword = () =>
    askResetPassword(
      {
        email: user.email,
        redirectTo: getAuthCallbackUrl(App_Auth_ResetPassword_Path),
      },
      {
        onSuccess: ({ error }) => {
          if (error) return;

          toast({
            title: resetPassword.sent.value,
            description: user.email,
            variant: 'success',
          });
        },
        onSettled: () => setIsConfirming(false),
      }
    );

  return (
    <Container
      roundedSize="3xl"
      padding="md"
      border
      borderColor="neutral"
      className="items-start gap-4"
    >
      <div>
        <h3 className="text-base font-medium text-text">
          {resetPassword.title}
        </h3>
        <p className="mt-1 text-sm text-neutral">{resetPassword.description}</p>
      </div>
      <Button
        variant="outline"
        color="text"
        size="sm"
        Icon={Mail}
        label={resetPassword.button.value}
        onClick={() => setIsConfirming(true)}
      >
        {resetPassword.button}
      </Button>

      <ConfirmModal
        isOpen={isConfirming}
        onClose={() => setIsConfirming(false)}
        onConfirm={handleResetPassword}
        title={resetPassword.confirmTitle}
        description={resetPassword.confirmDescription}
        confirmLabel={resetPassword.button.value}
        isLoading={isPending}
      >
        <p className="text-sm">
          <span className="font-semibold">{user.name}</span> ({user.email})
        </p>
      </ConfirmModal>
    </Container>
  );
};
