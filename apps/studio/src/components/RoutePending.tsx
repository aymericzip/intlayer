import { Loader } from '@intlayer/design-system/loader';
import { useMatches } from '@tanstack/react-router';
import type { FC } from 'react';
import { DashboardPageSkeleton } from './Dashboard/DashboardSkeleton';

/**
 * Shown while a route loads: the skeleton of a page inside the dashboard,
 * whose frame stays in place, a loader elsewhere.
 */
export const RoutePending: FC = () => {
  const isDashboard = useMatches({
    select: (matches) =>
      matches.some((match) => match.routeId.includes('/_dashboard')),
  });

  return isDashboard ? <DashboardPageSkeleton /> : <Loader />;
};
