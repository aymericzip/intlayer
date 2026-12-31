import {
  type VisitorFilter,
  visitorFilterSchema,
} from '@intlayer/backend-contract/analytics';
import { useSession } from '@intlayer/design-system/api';
import { usePersistedStore } from '@intlayer/design-system/hooks';

/**
 * Visitors the Analytics sections cover. The audience, the signals and the
 * funnels share it, so a selection made in one applies to the others.
 * Remembered for each project.
 *
 * @returns The filter, `undefined` for everyone but the team, and its setter.
 */
export const useVisitorFilter = () => {
  const { session } = useSession();
  const [storedFilter, storeFilter, , clearFilter] = usePersistedStore<
    VisitorFilter | undefined
  >(`intlayer:analytics:visitors:${session?.project?.id}`);
  // The storage can hold anything, and the backend refuses an invalid filter
  const { data: visitors } = visitorFilterSchema.safeParse(storedFilter);

  const setVisitors = (filter: VisitorFilter | undefined): void => {
    // The store ignores `undefined`
    if (filter) storeFilter(filter);
    else clearFilter();
  };

  return [visitors, setVisitors] as const;
};
