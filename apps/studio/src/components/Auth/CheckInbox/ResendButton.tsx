import { MagneticButton } from '@intlayer/design-system/button';
import { type FC, useEffect, useState } from 'react';
import { useIntlayer } from 'react-intlayer';

/** Time before an email can be sent again, in seconds. */
const RESEND_DELAY = 60;

type ResendButtonProps = {
  onResend: () => void;
  isLoading?: boolean;
};

/**
 * Sends an email again. Starts disabled for a minute, as an email was sent
 * right before it shows.
 */
export const ResendButton: FC<ResendButtonProps> = ({
  onResend,
  isLoading,
}) => {
  const { resend, resendIn } = useIntlayer('check-inbox');
  const [remainingSeconds, setRemainingSeconds] = useState(RESEND_DELAY);
  const isWaiting = remainingSeconds > 0;

  useEffect(() => {
    if (!isWaiting) return;

    const interval = setInterval(
      () => setRemainingSeconds((seconds) => Math.max(0, seconds - 1)),
      1000
    );

    return () => clearInterval(interval);
  }, [isWaiting]);

  const handleResend = () => {
    setRemainingSeconds(RESEND_DELAY);
    onResend();
  };

  return (
    <MagneticButton
      color="text"
      variant="outline"
      isFullWidth
      label={resend.value}
      disabled={isWaiting}
      isLoading={isLoading}
      onClick={handleResend}
    >
      {isWaiting ? resendIn({ seconds: remainingSeconds }) : resend}
    </MagneticButton>
  );
};
