import { useSession } from '@intlayer/design-system/api';
import { Container } from '@intlayer/design-system/container';
import { type FC, Suspense, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { AIUsageReport } from '#components/AICredits/AIUsageReport';
import { IS_SELF_HOSTED } from '#utils/selfHosted';
import {
  DangerZoneCard,
  isSettingsAdmin,
  SettingsCard,
  SettingsSectionLayout,
} from '../SettingsSectionLayout';
import { AccessKeyForm } from './AccessKey/AccessKeyForm';
import { AccessKeySuggestion } from './AccessKey/AccessKeySuggestion';
import { AutoFillSettings } from './AutoFillSettings/AutoFillSettings';
import { BuildSettings } from './BuildSettings/BuildSettings';
import { ConfigDetails } from './Config/ConfigDetails';
import { DeleteProjectModal } from './DeleteProjectModal';
import { EnvironmentsForm } from './Environments/EnvironmentsForm';
import { MembersForm } from './Members/MembersKeyForm';
import { OpenRouterSettings } from './OpenRouter';
import { ProjectBanner } from './ProjectBanner';
import { ProjectDetailsSkeleton } from './ProjectDetailsSkeleton';
import { ProjectEditionForm } from './ProjectEditionForm';
import { ProjectList, ProjectListSkeleton } from './ProjectList';
import { ProjectStorage } from './ProjectStorage';
import { RepositoryLink } from './RepositoryLink';

export const ProjectFormContent: FC = () => {
  const { session } = useSession();

  const isProjectMember =
    session?.roles?.includes('project_user') ||
    session?.roles?.includes('admin');
  const isProjectAdmin = isSettingsAdmin('project', session?.roles);

  const { project } = session ?? {};
  const [isDeletionModalOpen, setIsDeletionModalOpen] = useState(false);
  const {
    noAdminMessage,
    dangerZoneTitle,
    dangerZoneDescription,
    deleteProjectButton,
  } = useIntlayer('project-form');

  if (project) {
    const contents = {
      general: (
        <>
          <SettingsCard>
            <ProjectEditionForm />
          </SettingsCard>
          <SettingsCard>
            <EnvironmentsForm />
          </SettingsCard>
        </>
      ),
      members: (
        <SettingsCard>
          <MembersForm />
        </SettingsCard>
      ),
      'access-keys': (
        <SettingsCard>
          <AccessKeyForm />
        </SettingsCard>
      ),
      configuration: (
        <SettingsCard>
          <ConfigDetails projectConfig={project.configuration} />
        </SettingsCard>
      ),
      ai: (
        <>
          <SettingsCard>
            <OpenRouterSettings />
          </SettingsCard>
          <SettingsCard>
            <AutoFillSettings />
          </SettingsCard>
        </>
      ),
      repository: (
        <>
          <SettingsCard>
            <RepositoryLink />
          </SettingsCard>
          <SettingsCard>
            <BuildSettings />
          </SettingsCard>
        </>
      ),
      usage: (
        <>
          <SettingsCard>
            <AIUsageReport />
          </SettingsCard>
          {/* Self-hosted instances have no storage limit */}
          {!IS_SELF_HOSTED && <ProjectStorage projectId={project.id} />}
        </>
      ),
      'danger-zone': (
        <DangerZoneCard
          title={dangerZoneTitle}
          description={dangerZoneDescription}
          buttonLabel={deleteProjectButton.ariaLabel.value}
          buttonText={deleteProjectButton.text}
          onDelete={() => setIsDeletionModalOpen(true)}
        >
          <DeleteProjectModal
            isOpen={isDeletionModalOpen}
            onClose={() => setIsDeletionModalOpen(false)}
            onDelete={() => setIsDeletionModalOpen(false)}
          />
        </DangerZoneCard>
      ),
    };

    return (
      <div className="flex w-full flex-1 flex-col gap-8 self-start">
        {!isProjectAdmin && isProjectMember && (
          <Container
            roundedSize="xl"
            padding="md"
            border
            borderColor="neutral"
            className="flex size-full justify-center"
          >
            <p className="text-sm text-neutral">{noAdminMessage}</p>
          </Container>
        )}

        <ProjectBanner
          project={project}
          canRegenerateScreenshot={isProjectAdmin}
        />

        <AccessKeySuggestion />

        <SettingsSectionLayout scope="project" contents={contents} />
      </div>
    );
  }

  return <ProjectList />;
};

export const ProjectForm: FC = () => {
  const { session } = useSession();
  const isListShown = Boolean(session && !session.project);

  return (
    <Suspense
      fallback={
        isListShown ? <ProjectListSkeleton /> : <ProjectDetailsSkeleton />
      }
    >
      <ProjectFormContent />
    </Suspense>
  );
};
