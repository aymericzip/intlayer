import {
  useGetOrganizations,
  useSelectOrganization,
  useSession,
} from '@intlayer/design-system/api';
import { Building2 } from 'lucide-react';
import { useEffect } from 'react';
import { useIntlayer } from 'react-intlayer';
import { OrganizationForm } from '#components/Dashboard/OrganizationForm';
import { OrganizationSkeleton } from '#components/Dashboard/OrganizationForm/OrganizationSkeleton';
import { EmptyState } from '#components/EmptyState/EmptyState';

export const OrganizationAdminDetailPage = ({
  organizationId,
}: {
  organizationId: string;
}) => {
  const { data, isLoading } = useGetOrganizations({
    ids: organizationId,
    fetchAll: 'true',
  } as any);
  const { mutate: selectOrganization, isPending } = useSelectOrganization();
  const { noOrganizationFound } = useIntlayer('organization-admin-page');
  const { session } = useSession();
  const selectedOrganizationId = session?.organization?.id;

  const organization = (data?.data ?? [])[0];
  const targetOrganizationId = organization?.id;

  // Selecting an organization resets the selected project: only switch when
  // the admin opens another organization than the active one
  useEffect(() => {
    if (
      targetOrganizationId &&
      String(targetOrganizationId) !== String(selectedOrganizationId)
    ) {
      selectOrganization(targetOrganizationId);
    }
  }, [targetOrganizationId, selectedOrganizationId, selectOrganization]);

  if (isLoading || isPending) return <OrganizationSkeleton />;

  return organization ? (
    <OrganizationForm />
  ) : (
    <EmptyState Icon={Building2} title={noOrganizationFound} />
  );
};

export default OrganizationAdminDetailPage;
