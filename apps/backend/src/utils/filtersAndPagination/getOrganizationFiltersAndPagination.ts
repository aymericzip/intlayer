import { ensureArrayQueryFilter } from '@utils/ensureArrayQueryFilter';
import type { FastifyRequest } from 'fastify';
import type { QueryFilter, Types } from 'mongoose';
import type { Organization } from '@/types/organization.types';
import { createSearchPattern } from './createSearchPattern';
import { createWordSearchConditions } from './createWordSearchConditions';
import {
  type FiltersAndPagination,
  getFiltersAndPaginationFromBody,
} from './getFiltersAndPaginationFromBody';

export type OrganizationFiltersParams = {
  /**
   * Comma separated list of ids
   *
   * ```
   * GET /organizations?ids=5f8d9f1d8a1e4f0e8c0c,5f8d9f1d8a1e4f0e8d1
   * -> ids: "5f8d9f1d8a1e4f0e8c0c,5f8d9f1d8a1e4f0e8d1"
   * ```
   */
  ids?: string | string[];
  name?: string;
  search?: string;
  membersIds?: string[];
  sortBy?: string;
  sortOrder?: string;
  /**
   * For admin users, if true, will fetch all organizations without filtering by members
   */
  fetchAll?: 'true' | 'false';
};
export type OrganizationFilters = QueryFilter<Organization>;

/** Searched fields of an organization. Never add a credential. */
const ORGANIZATION_SEARCH_FIELDS = ['name', 'domain'] as const;

/**
 * Extracts filters and pagination information from the request body.
 * @param req - Fastify request object.
 * @param searchedProjectOrganizationIds - Organizations that own a project
 *   matching the search: they match it too.
 * @returns Object containing filters, page, pageSize, and getNumberOfPages functions.
 */
export type OrganizationFiltersAndPaginationResult = {
  filters: OrganizationFilters;
  sortOptions: Record<string, 1 | -1>;
  page: number;
  skip: number;
  pageSize: number;
  getNumberOfPages: (totalItems: number) => number;
};

export const getOrganizationFiltersAndPagination = (
  req: FastifyRequest<{
    Querystring: FiltersAndPagination<OrganizationFiltersParams>;
  }>,
  searchedProjectOrganizationIds: Types.ObjectId[] = []
): OrganizationFiltersAndPaginationResult => {
  const { filters: filtersRequest, ...pagination } =
    getFiltersAndPaginationFromBody<OrganizationFiltersParams>(req);
  const roles = req.session?.roles;
  const user = req.session?.user;

  let filters: OrganizationFilters = {};
  let sortOptions: Record<string, 1 | -1> = { updatedAt: -1 };

  const { name, search, ids, membersIds, fetchAll, sortBy, sortOrder } =
    filtersRequest ?? {};

  if (ids) {
    filters = { ...filters, _id: { $in: ensureArrayQueryFilter(ids) } };
  }

  // Non-admins can only see organizations they are members of
  if (!(roles?.includes('admin') && fetchAll === 'true')) {
    filters = { ...filters, membersIds: { $in: [user?.id] } };
  }

  if (name) {
    filters = { ...filters, name: createSearchPattern(name) };
  }

  if (search) {
    const searchConditions = createWordSearchConditions(
      search,
      ORGANIZATION_SEARCH_FIELDS
    );

    // MongoDB rejects an empty `$and`
    if (searchConditions.length > 0) {
      filters = {
        ...filters,
        $or: [
          { $and: searchConditions },
          { _id: { $in: searchedProjectOrganizationIds } },
        ],
      };
    }
  }

  if (membersIds) {
    filters = {
      ...filters,
      membersIds: { $in: ensureArrayQueryFilter(membersIds) },
    };
  }

  if (sortBy && sortOrder && (sortOrder === 'asc' || sortOrder === 'desc')) {
    sortOptions = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };
  }

  // A limited CLI token only lists its own organization
  if ((req.session?.session?.cliSessionScope ?? 'user') !== 'user') {
    filters = {
      $and: [filters, { _id: String(req.session?.organization?.id) }],
    };
  }

  return { filters, sortOptions, ...pagination };
};
