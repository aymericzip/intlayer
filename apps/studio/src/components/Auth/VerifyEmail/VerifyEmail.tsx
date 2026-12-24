import { getIntlayerAPI } from '@intlayer/api';
import {
  useSendVerificationEmail,
  useSession,
} from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import {
  type FC,
  type ReactNode,
  useEffect,
  useEffectEvent,
  useRef,
} from 'react';
import { useIntlayer } from 'react-intlayer';
import { getAuthCallbackUrl } from '#utils/getAuthCallbackUrl';
import { AuthPanel } from '../AuthPanel';
import { EmailAddress, ResendButton } from '../CheckInbox';
import { waitForSession } from './waitForSession';

type VerifyEmailProps = {
  email: string;
  /** Account to follow, known right after a registration. */
  userId?: string;
  /**
   * Called once. The link signs in the browser that opens it, which may be
   * the one of another device.
   */
  onVerified: (isSignedIn: boolean) => void;
  footer?: ReactNode;
};

/** Waits for the user to open the link sent to their email address. */
export const VerifyEmail: FC<VerifyEmailProps> = ({
  email,
  userId,
  onVerified,
  footer,
}) => {
  const { verifyEmail, refreshButton } = useIntlayer('verify-email-form');
  const { spamHint } = useIntlayer('check-inbox');
  const { revalidateSession } = useSession();
  const { mutate: sendVerificationEmail, isPending: isSending } =
    useSendVerificationEmail();
  const isDoneRef = useRef(false);

  const finish = (isSignedIn: boolean) => {
    if (isDoneRef.current) return;

    isDoneRef.current = true;
    onVerified(isSignedIn);
  };

  const checkSession = async () => {
    const session = await revalidateSession();

    if (session?.user) finish(true);
  };

  const handleFocus = useEffectEvent(checkSession);

  const handleVerified = useEffectEvent(async () =>
    finish(await waitForSession(revalidateSession))
  );

  useEffect(() => {
    if (!userId) return;

    // Reconnects by itself after a dropped connection, then the backend sends
    // the current status again.
    const eventSource = new EventSource(
      getIntlayerAPI().user.getVerifyEmailStatusURL(userId)
    );

    eventSource.onmessage = (event: MessageEvent<string>) => {
      const { status } = JSON.parse(event.data) as { status?: string };

      if (status !== 'verified') return;

      eventSource.close();
      handleVerified();
    };

    return () => eventSource.close();
  }, [userId]);

  // The link opens in another tab: look again when the user comes back
  useEffect(() => {
    const listener = () => handleFocus();

    window.addEventListener('focus', listener);
    return () => window.removeEventListener('focus', listener);
  }, []);

  return (
    <AuthPanel
      glyph="envelope"
      title={verifyEmail.title}
      description={verifyEmail.descriptionWithEmail({
        email: <EmailAddress>{email}</EmailAddress>,
      })}
      footer={footer}
      isTitleFocused
    >
      <p className="text-center text-sm text-neutral">{spamHint}</p>
      <ResendButton
        onResend={() =>
          sendVerificationEmail({ email, callbackURL: getAuthCallbackUrl() })
        }
        isLoading={isSending}
      />
      <Button
        label={refreshButton.ariaLabel.value}
        variant="link"
        color="text"
        size="sm"
        className="mx-auto"
        onClick={checkSession}
      >
        {refreshButton.text}
      </Button>
    </AuthPanel>
  );
};
