import { useGetOrganizations, useSession } from '@intlayer/design-system/api';
import { Modal } from '@intlayer/design-system/modal';
import { App_Dashboard_Projects_Path } from '@intlayer/design-system/routes';
import { cn } from '@intlayer/design-system/utils';
import { type FC, Suspense, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { AICredits } from '#components/AICredits/AICredits';
import { OrganizationStorage } from '#components/Database/TableList/OrganizationStorage';
import { useLocalizedNavigate } from '#hooks/useLocalizedNavigate';
import { IS_SELF_HOSTED } from '#utils/selfHosted';
import {
  DangerZoneCard,
  SettingsCard,
  SettingsSectionLayout,
} from '../SettingsSectionLayout';
import { DeleteOrganizationModal } from './DeleteOrganizationModal';
import { MailerSettings } from './Mailer';
import { MembersForm } from './Members/MembersForm';
import { NoOrganizationView } from './NoOrganizationView';
import { OrganizationBanner } from './OrganizationBanner';
import { OrganizationCreationForm } from './OrganizationCreationForm';
import { OrganizationEditionForm } from './OrganizationEditionForm';
import { OrganizationList } from './OrganizationList';
import {
  OrganizationListSkeleton,
  OrganizationSkeleton,
} from './OrganizationSkeleton';
import { PlanDetails } from './Plan/PlanDetails';
import { SSOSettings } from './SSO';

const OrganizationFormContent: FC = () => {
  const { session } = useSession();
  const { organization } = session ?? {};
  const navigate = useLocalizedNavigate();
  const [isCreationModalOpen, setIsCreationModalOpen] = useState(false);
  const [isDeletionModalOpen, setIsDeletionModalOpen] = useState(false);
  const { data: organizations, isPending, isSuccess } = useGetOrganizations();
  const {
    createOrganizationButton,
    dangerZoneTitle,
    dangerZoneDescription,
    deleteOrganizationButton,
  } = useIntlayer('organization-form');

  if (organization) {
    const contents = {
      general: (
        <SettingsCard>
          <OrganizationEditionForm />
        </SettingsCard>
      ),
      members: (
        <SettingsCard>
          <MembersForm />
        </SettingsCard>
      ),
      plan: (
        <>
          {!IS_SELF_HOSTED && (
            <SettingsCard>
              <PlanDetails />
            </SettingsCard>
          )}
          <div
            className={cn(
              'grid items-start gap-5',
              !IS_SELF_HOSTED && 'xl:grid-cols-2'
            )}
          >
            <SettingsCard>
              <AICredits />
            </SettingsCard>
            {/* Self-hosted instances have no storage limit */}
            {!IS_SELF_HOSTED && <OrganizationStorage />}
          </div>
        </>
      ),
      security: (
        <SettingsCard>
          <SSOSettings />
        </SettingsCard>
      ),
      email: (
        <SettingsCard>
          <MailerSettings />
        </SettingsCard>
      ),
      'danger-zone': (
        <DangerZoneCard
          title={dangerZoneTitle}
          description={dangerZoneDescription}
          buttonLabel={deleteOrganizationButton.ariaLabel.value}
          buttonText={deleteOrganizationButton.text}
          onDelete={() => setIsDeletionModalOpen(true)}
        >
          <DeleteOrganizationModal
            isOpen={isDeletionModalOpen}
            onClose={() => setIsDeletionModalOpen(false)}
            onDelete={() => setIsDeletionModalOpen(false)}
          />
        </DangerZoneCard>
      ),
    };

    return (
      <div className="flex w-full flex-1 flex-col gap-8 self-start">
        <OrganizationBanner organization={organization} />
        <SettingsSectionLayout scope="organization" contents={contents} />
      </div>
    );
  }

  if ((organizations?.data ?? []).length > 0) {
    return <OrganizationList />;
  }

  if (isSuccess && !isPending) {
    return (
      <>
        <Modal
          aria-label={createOrganizationButton.text.value}
          isOpen={isCreationModalOpen}
          onClose={() => setIsCreationModalOpen(false)}
          hasCloseButton
          padding="md"
          border
          borderColor="neutral"
          roundedSize="2xl"
        >
          <OrganizationCreationForm
            onOrganizationCreated={() => {
              setIsCreationModalOpen(false);
              // First organization: continue straight to project creation.
              navigate({ to: App_Dashboard_Projects_Path });
            }}
          />
        </Modal>

        <NoOrganizationView
          onClickCreateOrganization={() => setIsCreationModalOpen(true)}
        />
      </>
    );
  }

  return <OrganizationListSkeleton />;
};

export const OrganizationForm: FC = () => {
  const { session } = useSession();
  const isListShown = Boolean(session && !session.organization);

  return (
    <Suspense
      fallback={
        isListShown ? <OrganizationListSkeleton /> : <OrganizationSkeleton />
      }
    >
      <OrganizationFormContent />
    </Suspense>
  );
};
