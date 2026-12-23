import type { DatabaseScope } from '@/types/database.types';

/** Filter of the documents of a project environment. */
export const scopeFilter = (
  scope: Pick<DatabaseScope, 'projectId' | 'environmentId'>
): Pick<DatabaseScope, 'projectId' | 'environmentId'> => ({
  projectId: scope.projectId,
  environmentId: scope.environmentId,
});

/** Key of a project environment, or of one of its tables, in memory and queues. */
export const getScopeKey = (
  scope: Pick<DatabaseScope, 'projectId' | 'environmentId'>,
  ...segments: string[]
): string =>
  [
    scope.projectId.toHexString(),
    scope.environmentId?.toHexString() ?? 'production',
    ...segments,
  ].join(':');
