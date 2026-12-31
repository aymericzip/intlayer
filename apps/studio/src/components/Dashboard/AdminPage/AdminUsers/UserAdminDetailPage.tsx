import type {
  GetProjectsResult,
  ProjectAPI,
  ProjectMemberGranularAccessAPI,
} from '@intlayer/backend-contract/project';
import {
  useGetProjects,
  useGetUserById,
  useUpdateMemberAccess,
} from '@intlayer/design-system/api';
import { Badge } from '@intlayer/design-system/badge';
import { Button } from '@intlayer/design-system/button';
import { FormButton } from '@intlayer/design-system/form';
import { usePersistedStore } from '@intlayer/design-system/hooks';
import { Info, KeyRound, Settings } from '@intlayer/design-system/icons';
import { Checkbox, Radio } from '@intlayer/design-system/input';
import { Label } from '@intlayer/design-system/label';
import { Modal, ModalActions } from '@intlayer/design-system/modal';
import { App_Admin_Users_Path } from '@intlayer/design-system/routes';
import { EmptyState } from '@intlayer/design-system/studio';
import { cn } from '@intlayer/design-system/utils';
import type { Locale } from '@intlayer/types/allLocales';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { LocaleCheckboxList } from '#components/LocalePicker/LocaleCheckboxList';
import { Skeleton, SkeletonRows } from '#components/Skeleton';
import { UserDeleteAction } from '../../UserForm/UserDeleteAction';
import { UserEditForm } from '../../UserForm/UserEditForm';
import { UserEditSkeleton } from '../../UserForm/UserEditSkeleton';
import { AdminDetailLayout } from '../AdminDetailLayout';

type ProjectAccessFormProps = {
  projectId: string;
  userId: string;
  existingAccess: ProjectMemberGranularAccessAPI | undefined;
  environments: { id: string; name: string; isDefault?: boolean }[];
  locales: Locale[];
  onClose: () => void;
};

/** Mounted with the opened modal, so each opening starts from the saved access. */
const ProjectAccessForm: FC<ProjectAccessFormProps> = ({
  projectId,
  userId,
  existingAccess,
  environments,
  locales,
  onClose,
}) => {
  const content = useIntlayer('user-admin-detail-page');
  const { mutate: updateMemberAccess, isPending } = useUpdateMemberAccess();

  const [restrictEnvironments, setRestrictEnvironments] = useState(
    existingAccess?.allowedEnvironmentIds != null
  );
  const [selectedEnvIds, setSelectedEnvIds] = useState<(string | null)[]>(
    existingAccess?.allowedEnvironmentIds ?? []
  );
  const [restrictLocales, setRestrictLocales] = useState(
    existingAccess?.allowedLocales != null
  );
  const [selectedLocales, setSelectedLocales] = useState<Locale[]>(
    existingAccess?.allowedLocales ?? []
  );

  const toggleEnvId = (envId: string | null) => {
    setSelectedEnvIds((prev) =>
      prev.some((id) => (id === null ? envId === null : id === envId))
        ? prev.filter((id) => (id === null ? envId !== null : id !== envId))
        : [...prev, envId]
    );
  };

  const toggleLocale = (locale: string) => {
    setSelectedLocales((prev) =>
      prev.some((selectedLocale) => selectedLocale === locale)
        ? prev.filter((selectedLocale) => selectedLocale !== locale)
        : [...prev, locale as Locale]
    );
  };

  const handleSave = () => {
    updateMemberAccess(
      {
        userId,
        projectId,
        allowedEnvironmentIds: restrictEnvironments ? selectedEnvIds : null,
        allowedLocales: restrictLocales ? selectedLocales : null,
      },
      { onSuccess: onClose }
    );
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Environment access */}
      <div className="flex flex-col gap-3">
        <Label className="text-sm font-semibold">
          {content.environmentAccess}
        </Label>
        <Radio
          id={`env-admin-all-${userId}`}
          name={`envRestrict-admin-${userId}`}
          checked={!restrictEnvironments}
          onChange={() => setRestrictEnvironments(false)}
          label={content.allEnvironments}
          color="text"
          size="sm"
        />
        <Radio
          id={`env-admin-specific-${userId}`}
          name={`envRestrict-admin-${userId}`}
          checked={restrictEnvironments}
          onChange={() => setRestrictEnvironments(true)}
          label={content.restrictToSpecificEnvironments}
          color="text"
          size="sm"
        />
        {restrictEnvironments && (
          <div className="ms-6 flex flex-col gap-2">
            {environments.map((env) => {
              const envId = env.id === 'production' ? null : env.id;
              const isChecked = selectedEnvIds.some((id) =>
                id === null ? envId === null : id === envId
              );
              return (
                <Checkbox
                  name={`env-scope-admin-${envId ?? 'null'}`}
                  key={String(env.id)}
                  checked={isChecked}
                  onChange={() => toggleEnvId(envId)}
                  label={`${env.name}${env.isDefault ? ' ★' : ''}`}
                  color="text"
                  size="sm"
                />
              );
            })}
          </div>
        )}
      </div>

      {/* Locale access */}
      <div className="flex flex-col gap-3">
        <Label className="text-sm font-semibold">{content.localeAccess}</Label>
        <Radio
          id={`locale-admin-all-${userId}`}
          name={`localeRestrict-admin-${userId}`}
          checked={!restrictLocales}
          onChange={() => setRestrictLocales(false)}
          label={content.allLocales}
          color="text"
          size="sm"
        />
        <Radio
          id={`locale-admin-specific-${userId}`}
          name={`localeRestrict-admin-${userId}`}
          checked={restrictLocales}
          onChange={() => setRestrictLocales(true)}
          label={content.restrictToSpecificLocales}
          color="text"
          size="sm"
        />
        {restrictLocales && (
          <div className="ms-6">
            <LocaleCheckboxList
              locales={locales}
              selectedLocales={selectedLocales}
              onChange={toggleLocale}
            />
          </div>
        )}
      </div>

      <ModalActions className="mt-0">
        <FormButton
          type="submit"
          color="text"
          label={content.saveAccessConstraints.value}
          isLoading={isPending}
          onClick={handleSave}
        >
          {content.save}
        </FormButton>
      </ModalActions>
    </div>
  );
};

const deriveRole = (
  project: ProjectAPI,
  userId: string
): 'project_admin' | 'project_reviewer' | 'project_user' => {
  if (project.adminsIds?.some((id) => String(id) === userId))
    return 'project_admin';
  if (
    (project as ProjectAPI & { viewersIds?: string[] }).viewersIds?.some(
      (id) => String(id) === userId
    )
  )
    return 'project_reviewer';
  return 'project_user';
};

const isMember = (project: ProjectAPI, userId: string): boolean =>
  [
    ...(project.membersIds ?? []),
    ...(project.adminsIds ?? []),
    ...((project as ProjectAPI & { viewersIds?: string[] }).viewersIds ?? []),
  ].some((id) => String(id) === userId);

const ProjectAccessSection: FC<{ userId: string }> = ({ userId }) => {
  const content = useIntlayer('user-admin-detail-page');
  const { data: projectsData, isPending: isLoadingProjects } = useGetProjects(
    // Every project, not only those of the admin's organization
    { fetchAll: 'true', membersIds: [userId] },
    { enabled: true }
  );
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);

  const projects = ((projectsData as GetProjectsResult)?.data ?? []).filter(
    (project) => isMember(project, userId)
  );

  if (isLoadingProjects) {
    return (
      <div className="flex w-full flex-col gap-4">
        <span className="text-lg font-bold">{content.projectAccess}</span>
        <span className="sr-only">{content.loadingProjects}</span>
        <SkeletonRows
          rowCount={3}
          className="gap-4"
          rowClassName="rounded-lg border border-text/10"
        />
      </div>
    );
  }

  if (projects.length === 0) {
    return (
      <div className="flex w-full flex-col gap-4">
        <span className="text-lg font-bold">{content.projectAccess}</span>
        <span className="text-sm text-neutral">
          {content.noProjectMembership}
        </span>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col gap-4">
      <span className="text-lg font-bold">{content.projectAccess}</span>
      {projects.map((project) => {
        const projectIdStr = String(project.id);
        const accessEntry = project.memberAccess?.find(
          (entry) => String(entry.userId) === userId
        ) as ProjectMemberGranularAccessAPI | undefined;

        const role = deriveRole(project, userId);
        const environments = project.environments ?? [];
        const locales = (project.configuration?.internationalization?.locales ??
          []) as Locale[];

        return (
          <div
            key={projectIdStr}
            className="flex items-center justify-between rounded-2xl border border-text/10 px-4 py-3 [corner-shape:squircle] supports-[corner-shape:squircle]:rounded-3xl"
          >
            <Modal
              isOpen={activeProjectId === projectIdStr}
              onClose={() => setActiveProjectId(null)}
              isScrollable="y"
              title={content.accessControlProjectname({
                projectName: project.name,
              })}
              size="lg"
              padding="md"
            >
              {activeProjectId === projectIdStr && (
                <ProjectAccessForm
                  projectId={projectIdStr}
                  userId={userId}
                  existingAccess={accessEntry}
                  environments={environments}
                  locales={locales}
                  onClose={() => setActiveProjectId(null)}
                />
              )}
            </Modal>
            <div className="flex flex-col gap-1.5">
              <span className="text-sm font-medium">{project.name}</span>
              <div className="flex flex-wrap gap-1.5">
                <Badge variant="outline" color="neutral" size="sm">
                  {role}
                </Badge>
                {accessEntry?.allowedEnvironmentIds != null && (
                  <Badge variant="outline" color="text" size="sm">
                    {content.envsBadgePrefix}{' '}
                    {accessEntry.allowedEnvironmentIds
                      .map(
                        (id) =>
                          environments.find(
                            (e) => String(e.id) === String(id ?? 'production')
                          )?.name ??
                          id ??
                          'production'
                      )
                      .join(', ')}
                  </Badge>
                )}
                {accessEntry?.allowedLocales != null && (
                  <Badge variant="outline" color="text" size="sm">
                    {content.localesBadgePrefix}{' '}
                    {accessEntry.allowedLocales.join(', ')}
                  </Badge>
                )}
              </div>
            </div>
            <Button
              variant="hoverable"
              color="text"
              size="sm"
              label={content.configureAccess.value}
              Icon={Settings}
              onClick={() => setActiveProjectId(projectIdStr)}
            >
              {content.configure}
            </Button>
          </div>
        );
      })}
    </div>
  );
};

type UserTab = 'details' | 'projectAccess';

export const UserAdminDetailPage: FC<{ userId: string }> = ({ userId }) => {
  const { data: userResponse, isLoading } = useGetUserById(userId);
  const { userNotFound } = useIntlayer('user-delete-action');
  const { details } = useIntlayer('admin-entity-page');
  const { projectAccess } = useIntlayer('user-admin-detail-page');
  const [tab, setTab] = usePersistedStore<UserTab>(
    'intlayer:admin-user:tab',
    'details'
  );

  if (isLoading) {
    return (
      <AdminDetailLayout
        returnPath={App_Admin_Users_Path}
        title={<Skeleton className="h-4 w-32" />}
        contentClassName="max-w-6xl"
      >
        <UserEditSkeleton />
      </AdminDetailLayout>
    );
  }

  // One empty state instead of an error in every section
  if (!userResponse?.data) {
    return (
      <EmptyState glyph="userOff" title={userNotFound} className="flex-1" />
    );
  }

  return (
    <AdminDetailLayout
      returnPath={App_Admin_Users_Path}
      title={userResponse.data.name || userResponse.data.email}
      tabs={[
        { key: 'details', label: details, Icon: Info },
        { key: 'projectAccess', label: projectAccess, Icon: KeyRound },
      ]}
      activeTab={tab}
      onTabChange={setTab}
      contentClassName="max-w-6xl"
    >
      {/* Stays mounted, to keep the changes that are not saved yet */}
      <div className={cn('flex flex-col gap-8', tab !== 'details' && 'hidden')}>
        <UserEditForm userId={userId} />
        <UserDeleteAction userId={userId} />
      </div>
      {tab === 'projectAccess' && <ProjectAccessSection userId={userId} />}
    </AdminDetailLayout>
  );
};
