import { ensureArrayQueryFilter } from '@utils/ensureArrayQueryFilter';
import type { FastifyRequest } from 'fastify';
import type { QueryFilter } from 'mongoose';
import type { Tag } from '@/types/tag.types';
import { createSearchPattern } from './createSearchPattern';
import {
  type FiltersAndPagination,
  getFiltersAndPaginationFromBody,
} from './getFiltersAndPaginationFromBody';

export type TagFiltersParams = {
  ids?: string | string[];
  keys?: string | string[];
  name?: string;
  search?: string;
  organizationId?: string;
  /**
   * For admin users, if true, will fetch all tags without filtering by organization
   */
  fetchAll?: 'true' | 'false';
  /** Also list the tags only written in the dictionaries of the project */
  includeDictionaryTags?: 'true' | 'false';
};
export type TagFilters = QueryFilter<Tag>;

/** Keys kept among the tags only written in dictionaries. */
export type DictionaryTagFilters = {
  keys?: string[];
  search?: RegExp;
};

/**
 * Extracts filters and pagination information from the request body.
 * @param req - Fastify request object.
 * @returns Object containing filters, page, pageSize, and getNumberOfPages functions.
 */
export const getTagFiltersAndPagination = (
  req: FastifyRequest<{ Querystring: FiltersAndPagination<TagFiltersParams> }>
) => {
  const { filters: filtersRequest, ...pagination } =
    getFiltersAndPaginationFromBody<TagFiltersParams>(req);
  const roles = req.session?.roles;
  const organization = req.session?.organization;

  let filters: TagFilters = {};
  const sortOptions: Record<string, 1 | -1> = { updatedAt: -1 };

  const { name, search, ids, keys, organizationId, fetchAll } =
    filtersRequest ?? {};

  // Such a tag only has a key: neither an id nor a name can match it
  const dictionaryTagFilters: DictionaryTagFilters | null =
    filtersRequest?.includeDictionaryTags === 'true' && !ids && !name
      ? {
          keys: keys ? ensureArrayQueryFilter(keys) : undefined,
          search: search ? createSearchPattern(search) : undefined,
        }
      : null;

  if (ids) {
    filters = { ...filters, _id: { $in: ensureArrayQueryFilter(ids) } };
  }

  if (keys) {
    filters = { ...filters, key: { $in: ensureArrayQueryFilter(keys) } };
  }

  if (name) {
    filters = { ...filters, name: createSearchPattern(name) };
  }

  if (search) {
    const searchRegex = createSearchPattern(search);
    filters = {
      ...filters,
      $or: [
        { name: searchRegex },
        { key: searchRegex },
        { description: searchRegex },
        { instructions: searchRegex },
      ],
    };
  }

  if (organizationId) {
    filters = { ...filters, organizationId };
  }

  if (!(roles?.includes('admin') && fetchAll === 'true')) {
    filters = { ...filters, organizationId: organization?.id };
  }

  return { filters, dictionaryTagFilters, sortOptions, ...pagination };
};
