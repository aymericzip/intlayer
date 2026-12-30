import type { OrganizationAPI } from '@intlayer/backend-contract/organization';
import type { RepositoryConnection } from '@intlayer/backend-contract/project';
import { useSelectOrganization, useSession } from '@intlayer/design-system/api';
import { Loader } from '@intlayer/design-system/loader';
import { SlideTransition } from '@intlayer/design-system/slide-transition';
import { useHydrated } from '@tanstack/react-router';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { OrganizationList } from '#components/Dashboard/OrganizationForm/OrganizationList';
import { ProjectList } from '#components/Dashboard/ProjectForm/ProjectList';
import type { DetectedRepository } from '#components/Dashboard/ProjectForm/RepositoryLink/types';
import { AuthLayout, AuthPanel } from '../AuthPanel';
import { CliCommandPanel } from '../CliLogin/CliCommandPanel';
import { CliContext } from '../CliLogin/CliContext';
import { SignInForm } from '../SignIn';
import { CliRepositorySetup } from './CliRepositorySetup';

/** Command that opens this page. */
const CLI_REPOSITORY_COMMAND = 'npx intlayer init repository';

type CliRepositoryFlowProps = {
  /** Port of the local CLI server waiting for the result */
  port?: string;
  state?: string;
  /** Repository read from the local `origin` remote by the CLI */
  detectedRepository?: DetectedRepository;
};

const CLI_REPOSITORY_STEPS = ['login', 'org', 'project', 'repository'] as const;

type CliRepositoryStep = (typeof CLI_REPOSITORY_STEPS)[number];

/**
 * URL of the local CLI server reporting the outcome: the connected repository
 * (`provider:owner/repository`), or nothing when the step was skipped.
 */
const buildCliCallbackUrl = (
  port: string,
  state: string | undefined,
  repository: RepositoryConnection | null | undefined
): string => {
  const searchParams = new URLSearchParams({ state: state ?? '' });

  if (repository) {
    searchParams.set(
      'linkedRepository',
      `${repository.provider}:${repository.owner}/${repository.repository}`
    );
  }

  return `http://localhost:${port}/callback?${searchParams.toString()}`;
};

/**
 * Page opened by `intlayer init repository`: picks the CMS project, connects
 * its git repository and build settings, then hands back to the terminal.
 */
export const CliRepositoryFlow: FC<CliRepositoryFlowProps> = ({
  port,
  state,
  detectedRepository,
}) => {
  const isHydrated = useHydrated();
  const { session } = useSession();
  const { mutate: selectOrganization } = useSelectOrganization();
  const { signInTitle, title, description } = useIntlayer(
    'cli-repository-flow'
  );
  const {
    selectOrganization: selectOrganizationText,
    selectProject: selectProjectText,
  } = useIntlayer('cli-login-flow');

  const currentStep: CliRepositoryStep = !session?.user
    ? 'login'
    : !session.organization
      ? 'org'
      : !session.project
        ? 'project'
        : 'repository';

  const handleFinish = () => {
    if (!port) return;

    window.location.href = buildCliCallbackUrl(
      port,
      state,
      session?.project?.repository
    );
  };

  if (!port) return <CliCommandPanel command={CLI_REPOSITORY_COMMAND} />;

  // Brings the user back here, with the CLI context, after signing in
  const callbackUrl =
    typeof window === 'undefined'
      ? undefined
      : `${window.location.pathname}${window.location.search}`;

  // The server already knows the session: without the loader, the buttons show
  // before they react to a click
  const isLoading = !isHydrated || session === undefined;

  return (
    <Loader isLoading={isLoading}>
      <AuthLayout>
        <SlideTransition
          stepKey={currentStep}
          stepIndex={CLI_REPOSITORY_STEPS.indexOf(currentStep)}
          className="flex flex-col items-center"
        >
          {currentStep === 'login' && (
            <SignInForm title={signInTitle} callbackUrl={callbackUrl} />
          )}
          {currentStep === 'org' && (
            <AuthPanel
              key="org"
              glyph="building"
              title={selectOrganizationText}
              size="lg"
            >
              <OrganizationList
                onSelectOrganization={(organization: OrganizationAPI) =>
                  selectOrganization(organization.id)
                }
              />
            </AuthPanel>
          )}
          {currentStep === 'project' && (
            <AuthPanel
              key="project"
              glyph="folder"
              title={selectProjectText}
              size="lg"
            >
              <CliContext />
              <ProjectList />
            </AuthPanel>
          )}
          {currentStep === 'repository' && (
            <AuthPanel
              key="repository"
              glyph="branch"
              title={title}
              description={description}
              size="lg"
            >
              <CliContext />
              <CliRepositorySetup
                detectedRepository={detectedRepository}
                onFinish={handleFinish}
              />
            </AuthPanel>
          )}
        </SlideTransition>
      </AuthLayout>
    </Loader>
  );
};
