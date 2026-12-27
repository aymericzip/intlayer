import {
  useGetOrganizations,
  useSelectOrganization,
} from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { CopyToClipboard } from '@intlayer/design-system/copy-to-clipboard';
import { LogIn } from '@intlayer/design-system/icons';
import { App_Dashboard_Projects_Path } from '@intlayer/design-system/routes';
import { Tag } from '@intlayer/design-system/tag';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useDate } from 'react-intlayer/format';
import { EmptyState } from '#components/EmptyState/EmptyState';
import { EntityLogo } from '#components/EntityLogo/EntityLogo';
import { PageError } from '#components/PageStates/PageStates';
import { useLocalizedNavigate } from '#hooks/useLocalizedNavigate.ts';
import { IS_SELF_HOSTED } from '#utils/selfHosted';
import { SettingsBanner } from '../../SettingsSectionLayout/SettingsBanner';
import { AdminDetailSkeleton } from '../AdminDetailSkeleton';
import { AdminField } from '../AdminField';
import { AdminMemberList } from '../AdminMemberList';
import { OrganizationActivity } from './OrganizationActivity';
import { OrganizationProjectList } from './OrganizationProjectList';

type OrganizationAdminDetailPageProps = { organizationId: string };

/**
 * Overview of an organization for the admins. The active organization of the
 * admin only changes with the "open" button.
 */
export const OrganizationAdminDetailPage: FC<
  OrganizationAdminDetailPageProps
> = ({ organizationId }) => {
  const { noOrganizationFound } = useIntlayer('organization-admin-page');
  const { openOrganization, details, id, plan, domain, createdAt, updatedAt } =
    useIntlayer('admin-entity-page');
  const formatDate = useDate();
  const navigate = useLocalizedNavigate();
  const { data, isPending, isError, refetch } = useGetOrganizations({
    ids: organizationId,
    fetchAll: 'true',
  });
  const { mutate: selectOrganization, isPending: isOpening } =
    useSelectOrganization();

  if (isPending) return <AdminDetailSkeleton fieldCount={6} />;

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
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-4 pb-10">
      <SettingsBanner
        name={organization.name}
        media={<EntityLogo name={organization.name} size="xl" />}
        tag={
          !IS_SELF_HOSTED && (
            <Tag color="text" size="xs" border="none">
              {organization.plan?.type ?? 'FREE'}
            </Tag>
          )
        }
        aside={
          <Button
            label={openOrganization.value}
            Icon={LogIn}
            color="text"
            isLoading={isOpening}
            onClick={handleOpen}
          >
            {openOrganization}
          </Button>
        }
      />

      <Container
        roundedSize="3xl"
        padding="md"
        border
        borderColor="neutral"
        className="gap-4"
      >
        <h3 className="text-base font-medium text-text">{details}</h3>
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

      <OrganizationActivity organizationId={organization.id} />

      <AdminMemberList
        key={`members-${organization.id}`}
        membersIds={organization.membersIds}
        adminsIds={organization.adminsIds}
      />
      <OrganizationProjectList
        key={`projects-${organization.id}`}
        organizationId={organization.id}
      />
    </div>
  );
};

export default OrganizationAdminDetailPage;
