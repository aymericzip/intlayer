import { createFileRoute } from '@tanstack/react-router';
import { getSessionUser } from '#/server/backend';
import { findProjects, toShowcaseProject } from '#/server/projects';
import type { PaginatedApiResponse } from '#/server/responses';
import type { ShowcaseProject } from '#/utils/projectActions/types';

const DEFAULT_PAGE_SIZE = 20;
const MAX_PAGE_SIZE = 100;

/** A positive integer from the query, or the fallback. */
const readPositiveInteger = (
  value: string | null,
  fallback: number
): number => {
  const parsed = Number.parseInt(value ?? '', 10);

  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

export const Route = createFileRoute('/api/projects/')({
  server: {
    handlers: {
      /** Lists the projects, best voted first. */
      GET: async ({ request }) => {
        const { searchParams } = new URL(request.url);
        const page = readPositiveInteger(searchParams.get('page'), 1);
        const pageSize = Math.min(
          readPositiveInteger(searchParams.get('pageSize'), DEFAULT_PAGE_SIZE),
          MAX_PAGE_SIZE
        );

        const [{ projects, totalItems }, user] = await Promise.all([
          findProjects({
            search: searchParams.get('search') ?? undefined,
            selectedUseCases: searchParams.getAll('selectedUseCases'),
            isOpenSource: searchParams.get('isOpenSource') === 'true',
            page,
            pageSize,
          }),
          getSessionUser(request),
        ]);

        return Response.json(
          {
            success: true,
            data: projects.map((project) =>
              toShowcaseProject(project, user?.id)
            ),
            page,
            page_size: pageSize,
            total_pages: Math.ceil(totalItems / pageSize) || 1,
            total_items: totalItems,
          } satisfies PaginatedApiResponse<ShowcaseProject>,
          { headers: { 'cache-control': 'no-store' } }
        );
      },
    },
  },
});
