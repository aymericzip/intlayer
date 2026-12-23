import { ensureArrayQueryFilter } from '@utils/ensureArrayQueryFilter';
import { getDictionaryEnvironmentFilter } from '@utils/environmentAccess';
import type { FastifyRequest } from 'fastify';
import { createSearchPattern } from './createSearchPattern';
import {
  type FiltersAndPagination,
  getFiltersAndPaginationFromBody,
} from './getFiltersAndPaginationFromBody';

export type DictionaryFiltersParams = {
  ids?: string | string[];
  projectId?: string;
  projectIds?: string[];
  organizationId?: string;
  organizationIds?: string[];
  userId?: string;
  userIds?: string[];
  creatorId?: string;
  creatorIds?: string[];
  title?: string;
  description?: string;
  key?: string;
  keys?: string[];
  tags?: string | string[];
  kind?: 'dictionary' | 'collection' | 'variant';
  location?: 'remote' | 'local' | 'both' | 'none';
  /**
   * Filter by qualifier type:
   * - 'standard': dictionaries without any qualifier (item / variant)
   * - 'collection': dictionaries with an `item` qualifier
   * - 'variant': dictionaries with a `variant` qualifier
   * - 'named' or 'meta': string or structured variants, respectively
   *
   * Multiple values may be provided as a comma-separated string or array; the
   * result is the union of all matching types.
   */
  type?: string | string[];
  priority?: string;
  version?: string;
  search?: string;
  sortBy?: string;
  sortOrder?: string;
  /**
   * For admin users, if true, will fetch all users without filtering by organization
   */
  fetchAll?: 'true' | 'false';
};
export type DictionaryFilters = any; // mongoose.QueryFilter<Dictionary>;

const qualifierFilters = {
  standard: { item: { $exists: false }, variant: { $exists: false } },
  collection: { item: { $exists: true } },
  variant: { variant: { $exists: true } },
  named: { variant: { $type: 'string' } },
  meta: { variant: { $type: 'object' } },
};

/** Intersect the section with the selected types, independently of search. */
export const getDictionaryQualifierFilters = (
  kind: DictionaryFiltersParams['kind'],
  type: DictionaryFiltersParams['type']
): Record<string, unknown>[] => {
  const conditions: Record<string, unknown>[] = [];
  if (kind) {
    conditions.push(
      qualifierFilters[kind === 'dictionary' ? 'standard' : kind]
    );
  }
  const selected = ensureArrayQueryFilter(type) ?? [];
  const choices = Object.entries(qualifierFilters)
    .filter(([name]) => selected.includes(name))
    .map(([, filter]) => filter);
  if (choices.length) conditions.push({ $or: choices });
  return conditions;
};

/**
 * Extracts filters and pagination information from the request body.
 * @param req - Fastify request object.
 * @returns Object containing filters, page, pageSize, and getNumberOfPages functions.
 */
export const getDictionaryFiltersAndPagination = (
  req: FastifyRequest<{
    Querystring: FiltersAndPagination<DictionaryFiltersParams>;
  }>
) => {
  const { filters: filtersRequest, ...pagination } =
    getFiltersAndPaginationFromBody<DictionaryFiltersParams>(req);
  const roles = req.session?.roles;
  const project = req.session?.project;

  let filters: DictionaryFilters = {};
  let sortOptions: Record<string, 1 | -1> = { updatedAt: -1 };

  const {
    key,
    search,
    keys,
    tags,
    location,
    kind,
    type,
    priority,
    ids,
    projectId,
    projectIds,
    userId,
    userIds,
    creatorId,
    creatorIds,
    title,
    description,
    version,
    sortBy,
    sortOrder,
    fetchAll,
  } = filtersRequest ?? {};

  if (ids) {
    filters = { ...filters, _id: { $in: ensureArrayQueryFilter(ids) } };
  }

  if (projectId) {
    filters = { ...filters, projectIds: projectId };
  }

  if (projectIds) {
    filters = {
      ...filters,
      projectIds: { $in: ensureArrayQueryFilter(projectIds) },
    };
  }

  if (!(roles?.includes('admin') && fetchAll === 'true')) {
    filters = { ...filters, projectIds: { $in: project?.id } };
  }

  if (userId) {
    filters = { ...filters, creatorId: userId };
  }

  if (userIds) {
    filters = {
      ...filters,
      creatorId: { $in: ensureArrayQueryFilter(userIds) },
    };
  }

  if (creatorId) {
    filters = { ...filters, creatorId: creatorId };
  }

  if (creatorIds) {
    filters = {
      ...filters,
      creatorId: { $in: ensureArrayQueryFilter(creatorIds) },
    };
  }

  if (title) {
    filters = { ...filters, title: createSearchPattern(title) };
  }

  if (description) {
    filters = { ...filters, description: createSearchPattern(description) };
  }

  if (key) {
    filters = { ...filters, key: createSearchPattern(key) };
  }

  if (search) {
    const searchRegex = createSearchPattern(search);
    filters = {
      ...filters,
      $or: [
        { key: searchRegex },
        { title: searchRegex },
        { description: searchRegex },
        { tags: searchRegex },
      ],
    };
  }

  if (keys) {
    filters = { ...filters, key: { $in: ensureArrayQueryFilter(keys) } };
  }

  if (tags) {
    filters = { ...filters, tags: { $in: ensureArrayQueryFilter(tags) } };
  }

  const qualifiers = getDictionaryQualifierFilters(kind, type);
  if (qualifiers.length) filters.$and = qualifiers;

  if (location === 'local') {
    filters = { ...filters, _id: null };
  }

  if (priority) {
    filters = { ...filters, priority: Number(priority) };
  }

  if (version) {
    filters = { ...filters, [`content.${version}`]: { $exists: true } };
  }

  if (sortBy && sortOrder && (sortOrder === 'asc' || sortOrder === 'desc')) {
    sortOptions = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };
  }

  // Always scope by environment; nothing matches when it is not allowed
  filters = {
    ...filters,
    ...(getDictionaryEnvironmentFilter(req.session) ?? { _id: null }),
  };

  return { filters, sortOptions, ...pagination };
};
