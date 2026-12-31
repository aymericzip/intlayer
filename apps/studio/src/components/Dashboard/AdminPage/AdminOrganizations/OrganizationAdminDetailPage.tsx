import {
  useGetOrganizations,
  useSelectOrganization,
} from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { CopyToClipboard } from '@intlayer/design-system/copy-to-clipboard';
import { usePersistedStore } from '@intlayer/design-system/hooks';
import {
  ChartLine,
  FolderKanban,
  Info,
  LogIn,
  Users,
} from '@intlayer/design-system/icons';
import {
  App_Admin_Organizations_Path,
  App_Dashboard_Projects_Path,
} from '@intlayer/design-system/routes';
import { EmptyState, EntityLogo } from '@intlayer/design-system/studio';
import { Tag } from '@intlayer/design-system/tag';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useDate } from 'react-intlayer/format';
import { PageError } from '#components/PageStates/PageStates';
import { useLocalizedNavigate } from '#hooks/useLocalizedNavigate.ts';
import { IS_SELF_HOSTED } from '#utils/selfHosted';
import { AdminDetailLayout } from '../AdminDetailLayout';
import { AdminDetailSkeleton } from '../AdminDetailSkeleton';
import { AdminField } from '../AdminField';
import { AdminMemberList } from '../AdminMemberList';
import { OrganizationActivity } from './OrganizationActivity';
import { OrganizationProjectList } from './OrganizationProjectList';

type OrganizationTab = 'details' | 'activity' | 'members' | 'projects';

type OrganizationAdminDetailPageProps = { organizationId: string };

/**
 * Overview of an organization for the admins. The active organization of the
 * admin only changes with the "open" button.
 */
export const OrganizationAdminDetailPage: FC<
  OrganizationAdminDetailPageProps
> = ({ organizationId }) => {
  const { noOrganizationFound } = useIntlayer('organization-admin-page');
  const {
    openOrganization,
    details,
    members,
    projects,
    id,
    plan,
    domain,
    createdAt,
    updatedAt,
  } = useIntlayer('admin-entity-page');
  const { title: activity } = useIntlayer('admin-activity-card');
  const [tab, setTab] = usePersistedStore<OrganizationTab>(
    'intlayer:admin-organization:tab',
    'details'
  );
  const formatDate = useDate();
  const navigate = useLocalizedNavigate();
  const { data, isPending, isError, refetch } = useGetOrganizations({
    ids: organizationId,
    fetchAll: 'true',
  });
  const { mutate: selectOrganization, isPending: isOpening } =
    useSelectOrganization();

  if (isPending)
    return (
      <AdminDetailSkeleton
        returnPath={App_Admin_Organizations_Path}
        fieldCount={6}
      />
    );

  if (isError) return <PageError onRetry={() => refetch()} />;

  const organization = data?.data?.[0];

  if (!organization) {
    return <EmptyState glyph="building" title={noOrganizationFound} />;
  }

  const handleOpen = () =>
    selectOrganization(organization.id, {
      onSuccess: () => navigate({ to: App_Dashboard_Projects_Path }),
    });

  return (
    <AdminDetailLayout
      returnPath={App_Admin_Organizations_Path}
      media={<EntityLogo name={organization.name} size="sm" />}
      title={organization.name}
      tabs={[
        { key: 'details', label: details, Icon: Info },
        { key: 'activity', label: activity, Icon: ChartLine },
        { key: 'members', label: members, Icon: Users },
        { key: 'projects', label: projects, Icon: FolderKanban },
      ]}
      activeTab={tab}
      onTabChange={setTab}
      rightContent={
        <>
          {!IS_SELF_HOSTED && (
            <Tag color="text" size="xs" border="none">
              {organization.plan?.type ?? 'FREE'}
            </Tag>
          )}
          <Button
            label={openOrganization.value}
            Icon={LogIn}
            color="text"
            isLoading={isOpening}
            onClick={handleOpen}
          >
            {openOrganization}
          </Button>
        </>
      }
    >
      {tab === 'details' && (
        <Container
          roundedSize="3xl"
          padding="md"
          border
          borderColor="neutral"
          className="gap-4"
        >
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <AdminField label={id}>
              <CopyToClipboard text={organization.id} size={10}>
                <span dir="ltr" className="font-mono text-xs break-all">
                  {organization.id}
                </span>
              </CopyToClipboard>
            </AdminField>
            <AdminField label={domain}>
              <bdi dir="ltr">{organization.domain || '—'}</bdi>
            </AdminField>
            {!IS_SELF_HOSTED && (
              <AdminField label={plan}>
                {[
                  organization.plan?.type ?? 'FREE',
                  organization.plan?.period,
                  organization.plan?.status,
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </AdminField>
            )}
            <AdminField label={createdAt}>
              {formatDate(organization.createdAt, 'short')}
            </AdminField>
            <AdminField label={updatedAt}>
              {formatDate(organization.updatedAt, 'short')}
            </AdminField>
          </div>
        </Container>
      )}

      {tab === 'activity' && (
        <OrganizationActivity organizationId={organization.id} />
      )}

      {tab === 'members' && (
        <AdminMemberList
          key={`members-${organization.id}`}
          membersIds={organization.membersIds}
          adminsIds={organization.adminsIds}
        />
      )}
      {tab === 'projects' && (
        <OrganizationProjectList
          key={`projects-${organization.id}`}
          organizationId={organization.id}
        />
      )}
    </AdminDetailLayout>
  );
};

export default OrganizationAdminDetailPage;
