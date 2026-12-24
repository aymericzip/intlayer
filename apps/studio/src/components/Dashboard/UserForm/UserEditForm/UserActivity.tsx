import { useGetUserActivity } from '@intlayer/design-system/api';
import type { FC } from 'react';
import { AdminActivityCard } from '../../AdminPage/AdminActivityCard';

/** Activity of a user, for the admins. */
export const UserActivity: FC<{ userId: string }> = ({ userId }) => {
  const { data, isError, refetch } = useGetUserActivity(userId);
  const activity = data?.data;
  const counters = activity
    ? ([
        { key: 'activeSessionCount', count: activity.activeSessionCount },
        { key: 'projectCount', count: activity.projectCount },
        { key: 'dictionaryCount', count: activity.dictionaryCount },
        { key: 'discussionCount', count: activity.discussionCount },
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
