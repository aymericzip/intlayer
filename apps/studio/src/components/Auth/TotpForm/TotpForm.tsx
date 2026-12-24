import { Button } from '@intlayer/design-system/button';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useAuthNavigation } from '#hooks/useAuthNavigation';
import { AuthPanel } from '../AuthPanel';
import { AuthenticatorForm } from './AuthenticatorForm';
import { BackupCodeForm } from './BackupCodeForm';

/** Second step of the sign-in, with the authenticator app or a backup code. */
export const TotpForm: FC = () => {
  const { title, description } = useIntlayer('2fa-page');
  const { useBackupCode } = useIntlayer('totp-form');
  const { useAuthenticatorApp } = useIntlayer('backup-code-tab');
  const { completeSignIn } = useAuthNavigation();
  const [isBackupCode, setIsBackupCode] = useState(false);
  const switchLabel = isBackupCode ? useAuthenticatorApp : useBackupCode;

  return (
    <AuthPanel
      glyph="shield"
      title={title}
      description={description}
      footer={
        <Button
          variant="link"
          color="text"
          label={switchLabel.value}
          onClick={() => setIsBackupCode(!isBackupCode)}
        >
          {switchLabel}
        </Button>
      }
    >
      {isBackupCode ? (
        <BackupCodeForm onVerified={completeSignIn} />
      ) : (
        <AuthenticatorForm onVerified={completeSignIn} />
      )}
    </AuthPanel>
  );
};
