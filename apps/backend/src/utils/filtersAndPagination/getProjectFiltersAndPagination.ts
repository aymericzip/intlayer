import { ensureArrayQueryFilter } from '@utils/ensureArrayQueryFilter';
import type { FastifyRequest } from 'fastify';
import type { QueryFilter } from 'mongoose';
import type { Project } from '@/types/project.types';
import { createSearchPattern } from './createSearchPattern';
import {
  type FiltersAndPagination,
  getFiltersAndPaginationFromBody,
} from './getFiltersAndPaginationFromBody';

export type ProjectFiltersParams = {
  ids?: string | string[];
  name?: string;
  search?: string;
  organizationId?: string;
  membersIds?: string[];
  sortBy?: string;
  sortOrder?: string;
  /**
   * For admin users, if true, will fetch all projects without filtering by organization
   */
  fetchAll?: 'true' | 'false';
};
export type ProjectFilters = QueryFilter<Project>;

/**
 * Extracts filters and pagination information from the request body.
 * @param req - Fastify request object.
 * @returns Object containing filters, page, pageSize, and getNumberOfPages functions.
 */
export type ProjectFiltersAndPaginationResult = {
  filters: ProjectFilters;
  sortOptions: Record<string, 1 | -1>;
  page: number;
  skip: number;
  pageSize: number;
  getNumberOfPages: (totalItems: number) => number;
};

export const getProjectFiltersAndPagination = (
  req: FastifyRequest<{
    Querystring: FiltersAndPagination<ProjectFiltersParams>;
  }>
): ProjectFiltersAndPaginationResult => {
  const { filters: filtersRequest, ...pagination } =
    getFiltersAndPaginationFromBody<ProjectFiltersParams>(req);
  const roles = req.session?.roles;
  const organization = req.session?.organization;

  let filters: ProjectFilters = {};
  let sortOptions: Record<string, 1 | -1> = { updatedAt: -1 };

  const {
    name,
    search,
    ids,
    organizationId,
    membersIds,
    sortBy,
    sortOrder,
    fetchAll,
  } = filtersRequest ?? {};

  if (ids) {
    filters = { ...filters, _id: { $in: ensureArrayQueryFilter(ids) } };
  }

  if (name) {
    filters = { ...filters, name: createSearchPattern(name) };
  }

  if (search) {
    const searchRegex = createSearchPattern(search);
    filters = {
      ...filters,
      $or: [{ name: searchRegex }],
    };
  }

  if (organizationId) {
    filters = { ...filters, organizationId };
  }

  if (membersIds) {
    const isMember = { $in: ensureArrayQueryFilter(membersIds) };

    // Viewers are only listed in `viewersIds`. In `$and`: the search uses `$or`
    filters = {
      ...filters,
      $and: [
        {
          $or: [
            { membersIds: isMember },
            { adminsIds: isMember },
            { viewersIds: isMember },
          ],
        },
      ],
    };
  }

  if (sortBy && sortOrder && (sortOrder === 'asc' || sortOrder === 'desc')) {
    sortOptions = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };
  }

  if (!(roles?.includes('admin') && fetchAll === 'true')) {
    filters = { ...filters, organizationId: organization?.id };
  }

  // `null` matches nothing: the project of the token was deleted
  if (req.session?.session?.cliSessionScope === 'project') {
    filters = { $and: [filters, { _id: req.session.project?.id ?? null }] };
  }

  return { filters, sortOptions, ...pagination };
};
