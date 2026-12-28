import { Button, MagneticButton } from '@intlayer/design-system/button';
import { Loader } from '@intlayer/design-system/loader';
import {
  App_Auth_SignIn_Path,
  App_Home_Path,
} from '@intlayer/design-system/routes';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useTracker } from 'react-intlayer/analytics';
import { AuthLayout, AuthPanel } from '#components/Auth/AuthPanel';
import { useDemoBootstrap } from '#hooks/useDemoBootstrap';
import { useLocalizedNavigate } from '#hooks/useLocalizedNavigate';
import { sessionQueryOptions } from '#utils/auth';

type DemoPageUIProps = {
  autoBootstrap: boolean;
};

export const DemoPageUI = ({ autoBootstrap }: DemoPageUIProps) => {
  const content = useIntlayer('demo-route');
  const navigate = useLocalizedNavigate();
  const { track } = useTracker();
  const { switchToDemoSession, isBootstrapping } = useDemoBootstrap();

  const { data: session, isFetching: isSessionLoading } = useQuery({
    ...sessionQueryOptions,
    staleTime: 0,
  });
  const hasAttemptedBootstrap = useRef(false);

  const isAuthenticated = !!session?.user;

  useEffect(() => {
    if (
      !isSessionLoading &&
      !isAuthenticated &&
      autoBootstrap &&
      !hasAttemptedBootstrap.current
    ) {
      hasAttemptedBootstrap.current = true;
      switchToDemoSession();
    }
  }, [isSessionLoading, isAuthenticated, autoBootstrap, switchToDemoSession]);

  if (
    isSessionLoading ||
    isBootstrapping ||
    (autoBootstrap && !isAuthenticated)
  ) {
    return <Loader />;
  }

  const primaryAction = isAuthenticated
    ? { label: content.returnToHomepage, path: App_Home_Path }
    : { label: content.signInOrSignUp, path: App_Auth_SignIn_Path };
  const demoLabel = isAuthenticated
    ? content.switchToDemoSession
    : content.exploreDemo;

  return (
    <AuthLayout>
      <AuthPanel
        glyph="user"
        title={
          isAuthenticated ? content.demoSession : content.welcomeToIntlayer
        }
        description={
          isAuthenticated
            ? content.youAreCurrentlyLoggedIn
            : content.notSignedInPrompt
        }
      >
        <MagneticButton
          onClick={() => navigate({ to: primaryAction.path })}
          color="text"
          isFullWidth
          label={primaryAction.label.value}
        >
          {primaryAction.label}
        </MagneticButton>
        <Button
          onClick={() => {
            track('demo_opened');
            switchToDemoSession();
          }}
          color="text"
          variant="outline"
          isFullWidth
          label={demoLabel.value}
        >
          {demoLabel}
        </Button>
      </AuthPanel>
    </AuthLayout>
  );
};
