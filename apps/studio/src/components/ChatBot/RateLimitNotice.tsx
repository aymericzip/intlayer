import { Container } from '@intlayer/design-system/container';
import { App_Auth_SignIn_Path } from '@intlayer/design-system/routes';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { Link } from '#components/Link/Link';

/** Shown once a visitor without an account used every free question. */
export const RateLimitNotice: FC = () => {
  const { rateLimitExceededMessage, signInButton } = useIntlayer('chat');

  return (
    <Container
      className="mx-auto mt-3 flex max-w-md flex-col gap-4 text-center text-sm"
      borderColor="neutral"
      border
      roundedSize="2xl"
      padding="md"
    >
      <span>{rateLimitExceededMessage}</span>
      <Link
        to={App_Auth_SignIn_Path}
        label={signInButton.label.value}
        color="text"
        variant="button-outlined"
      >
        {signInButton.text}
      </Link>
    </Container>
  );
};
