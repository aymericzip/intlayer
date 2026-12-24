import { useSignInSocial } from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useOAuthCallbackError } from '#hooks/useOAuthCallbackError.ts';
import { getAuthCallbackUrl } from '#utils/getAuthCallbackUrl';
import { LastUsedIndicator } from '../LastUsedIndicator';
import { SOCIAL_PROVIDERS, type SocialProviderName } from './providers';

type SocialLoginButtonProps = {
  provider: SocialProviderName;
  callbackUrl?: string;
};

const SocialLoginButton: FC<SocialLoginButtonProps> = ({
  provider,
  callbackUrl,
}) => {
  const content = useIntlayer('externals-login-buttons');
  const { mutateAsync: signInSocial, isPending } = useSignInSocial();
  const { id, name, Icon, ...options } = SOCIAL_PROVIDERS[provider];

  const button = (
    <Button
      color="text"
      variant="fade"
      isFullWidth
      textAlign="center"
      label={content[provider].label.value}
      Icon={Icon}
      isLoading={isPending}
      onClick={() =>
        signInSocial({
          provider: id,
          ...options,
          callbackURL: getAuthCallbackUrl(callbackUrl),
          errorCallbackURL: getAuthCallbackUrl(),
        })
      }
    >
      {name}
    </Button>
  );

  return provider === 'github' || provider === 'google' ? (
    <LastUsedIndicator method={provider}>{button}</LastUsedIndicator>
  ) : (
    button
  );
};

type ExternalsLoginButtonsProps = {
  providers: readonly SocialProviderName[];
  callbackUrl?: string;
};

/** Sign-in buttons of the social and git providers, to place in a grid. */
export const ExternalsLoginButtons: FC<ExternalsLoginButtonsProps> = ({
  providers,
  callbackUrl,
}) => {
  useOAuthCallbackError();

  return providers.map((provider) => (
    <SocialLoginButton
      key={provider}
      provider={provider}
      callbackUrl={callbackUrl}
    />
  ));
};
