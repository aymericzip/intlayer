import { useGetOrganizationActivity } from '@intlayer/design-system/api';
import type { FC } from 'react';
import { AdminActivityCard } from '../AdminActivityCard';

/** Activity in an organization and all its projects, for the admins. */
export const OrganizationActivity: FC<{ organizationId: string }> = ({
  organizationId,
}) => {
  const { data, isError, refetch } = useGetOrganizationActivity(organizationId);
  const activity = data?.data;
  const counters = activity
    ? ([
        { key: 'activeMemberCount', count: activity.activeMemberCount },
        { key: 'projectCount', count: activity.projectCount },
        { key: 'dictionaryCount', count: activity.dictionaryCount },
        { key: 'discussionCount', count: activity.discussionCount },
        { key: 'aiRequestCount', count: activity.aiRequestCount },
      ] as const)
    : [];

  return (
    <AdminActivityCard
      activity={activity}
      counters={[...counters]}
      isError={isError}
      onRetry={() => refetch()}
      isProjectShown
    />
  );
};
