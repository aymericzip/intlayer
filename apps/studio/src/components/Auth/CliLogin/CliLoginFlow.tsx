import type { OrganizationAPI } from '@intlayer/backend-contract/organization';
import { useSelectOrganization, useSession } from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { Loader } from '@intlayer/design-system/loader';
import { SlideTransition } from '@intlayer/design-system/slide-transition';
import { useHydrated } from '@tanstack/react-router';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { OrganizationList } from '#components/Dashboard/OrganizationForm/OrganizationList';
import type { ProjectFeature } from '#components/Dashboard/ProjectForm/AccessKey/accessKeyPermissions';
import { ProjectList } from '#components/Dashboard/ProjectForm/ProjectList';
import { AuthLayout, AuthPanel } from '../AuthPanel';
import { SignInForm } from '../SignIn';
import { CliAccountSelector } from './CliAccountSelector';
import { CliCommandPanel } from './CliCommandPanel';
import { CliContext } from './CliContext';
import { CliCredentialSelector } from './CliCredentialSelector';
import { CliProjectQuickCreate } from './CliProjectQuickCreate';

/** Command that opens this page. */
const CLI_LOGIN_COMMAND = 'npx intlayer login';

type CliLoginFlowProps = {
  port?: string;
  state?: string;
  backendUrl?: string;
  /** Project name suggested by the CLI for the folder it runs in */
  projectName?: string;
  /** Features the CLI detected: their rights are checked on a new access key */
  features?: readonly ProjectFeature[];
};

const CLI_LOGIN_STEPS = ['login', 'account', 'org', 'project', 'key'] as const;

type CliLoginStep = (typeof CLI_LOGIN_STEPS)[number];

/**
 * Builds the URL the auth providers send the browser back to, so the user
 * lands on this same CLI login page with the CLI context preserved.
 */
const buildCallbackUrl = ({
  port,
  state,
  backendUrl,
  projectName,
  features,
}: CliLoginFlowProps): string | undefined => {
  if (typeof window === 'undefined') return undefined;

  const searchParams = new URLSearchParams();
  if (port) searchParams.set('port', port);
  if (state) searchParams.set('state', state);
  if (backendUrl) searchParams.set('backendUrl', backendUrl);
  if (projectName) searchParams.set('projectName', projectName);
  if (features?.length) searchParams.set('features', features.join(','));

  return `${window.location.pathname}?${searchParams.toString()}`;
};

export const CliLoginFlow: FC<CliLoginFlowProps> = ({
  port,
  state,
  backendUrl,
  projectName,
  features,
}) => {
  const isHydrated = useHydrated();
  const { session } = useSession();
  const { mutate: selectOrganization } = useSelectOrganization();
  const {
    loginTitle,
    selectOrganization: selectOrganizationText,
    selectProject: selectProjectText,
    accountSelector,
    quickCreateProject,
  } = useIntlayer('cli-login-flow');

  const userId = session?.user ? String(session.user.id) : undefined;
  const sessionId = session?.session?.id
    ? String(session.session.id)
    : undefined;

  // Whether a session already existed when the page loaded. In that case the
  // user must confirm (or switch) the account before the CLI is bound to it.
  const [hasLandedWithSession, setHasLandedWithSession] = useState<
    boolean | null
  >(null);
  // User id the CLI login was explicitly confirmed for.
  const [confirmedUserId, setConfirmedUserId] = useState<string | null>(null);
  // Session id the user was holding when asking to sign in with another
  // account. Any new session (even for the same user) clears it.
  const [signInFromSessionId, setSignInFromSessionId] = useState<string | null>(
    null
  );

  if (session !== undefined && hasLandedWithSession === null) {
    setHasLandedWithSession(Boolean(session?.user));
  }

  // A successful sign-in with another account is an explicit choice: skip the
  // account confirmation for it.
  if (
    signInFromSessionId !== null &&
    userId &&
    sessionId &&
    sessionId !== signInFromSessionId
  ) {
    setConfirmedUserId(userId);
    setSignInFromSessionId(null);
  }

  const callbackUrl = buildCallbackUrl({
    port,
    state,
    backendUrl,
    projectName,
    features,
  });

  // The server already knows the session: without the loader, the buttons show
  // before they react to a click
  const isLoading =
    !isHydrated || session === undefined || hasLandedWithSession === null;

  const isSigningInAnotherAccount =
    signInFromSessionId !== null && sessionId === signInFromSessionId;
  const needsAccountConfirmation =
    hasLandedWithSession === true && confirmedUserId !== userId;

  const currentStep: CliLoginStep =
    !userId || isSigningInAnotherAccount
      ? 'login'
      : needsAccountConfirmation
        ? 'account'
        : !session?.organization
          ? 'org'
          : !session?.project
            ? 'project'
            : 'key';

  const handleOrganizationSelect = (organization: OrganizationAPI) => {
    selectOrganization(organization.id);
  };

  if (!port) return <CliCommandPanel command={CLI_LOGIN_COMMAND} />;

  return (
    <Loader isLoading={isLoading}>
      <AuthLayout>
        <SlideTransition
          stepKey={currentStep}
          stepIndex={CLI_LOGIN_STEPS.indexOf(currentStep)}
          className="flex flex-col items-center"
        >
          {currentStep === 'login' && (
            <>
              <SignInForm title={loginTitle} callbackUrl={callbackUrl} />
              {isSigningInAnotherAccount && (
                <Button
                  className="mt-2"
                  color="text"
                  variant="link"
                  size="sm"
                  label={accountSelector.backToAccounts.value}
                  onClick={() => setSignInFromSessionId(null)}
                >
                  {accountSelector.backToAccounts}
                </Button>
              )}
            </>
          )}
          {currentStep === 'account' && userId && sessionId && (
            <CliAccountSelector
              onConfirm={() => setConfirmedUserId(userId)}
              onUseAnotherAccount={() => setSignInFromSessionId(sessionId)}
            />
          )}
          {currentStep === 'org' && (
            <AuthPanel
              key="org"
              glyph="building"
              title={selectOrganizationText}
              size="lg"
              isTitleFocused
            >
              <OrganizationList
                onSelectOrganization={handleOrganizationSelect}
              />
            </AuthPanel>
          )}
          {currentStep === 'project' && (
            <AuthPanel
              key="project"
              glyph="folder"
              title={selectProjectText}
              size="lg"
              isTitleFocused
            >
              <CliContext />
              {projectName && (
                <>
                  <CliProjectQuickCreate projectName={projectName} />
                  <span className="text-sm text-neutral">
                    {quickCreateProject.orPickExisting}
                  </span>
                </>
              )}
              <ProjectList />
            </AuthPanel>
          )}
          {currentStep === 'key' && (
            <AuthPanel key="key" glyph="key" title={loginTitle} isTitleFocused>
              <CliContext />
              <CliCredentialSelector
                port={port}
                state={state}
                backendUrl={backendUrl}
                features={features}
              />
            </AuthPanel>
          )}
        </SlideTransition>
      </AuthLayout>
    </Loader>
  );
};
