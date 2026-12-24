import { useGetProjectActivity } from '@intlayer/design-system/api';
import type { FC } from 'react';
import { AdminActivityCard } from '../AdminActivityCard';

/** Activity in a project, for the admins. */
export const ProjectActivity: FC<{ projectId: string }> = ({ projectId }) => {
  const { data, isError, refetch } = useGetProjectActivity(projectId);
  const activity = data?.data;
  const counters = activity
    ? ([
        { key: 'activeMemberCount', count: activity.activeMemberCount },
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
    />
  );
};
