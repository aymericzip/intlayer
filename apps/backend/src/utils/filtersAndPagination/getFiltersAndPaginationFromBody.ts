import type { FastifyRequest } from 'fastify';
import type { ObjectId } from 'mongoose';

const DEFAULT_PAGE_SIZE = 1000;
const DEFAULT_PAGE = 1;

type Filters = Record<string, string | string[] | ObjectId | ObjectId[]>;

export type FiltersAndPagination<T extends Filters> =
  | ({
      page?: string | number;
      pageSize?: string | number;
    } & T)
  | undefined;

export type FiltersAndPaginationResult<T extends Filters> = {
  filters: T;
  page: number;
  skip: number;
  pageSize: number;
  getNumberOfPages: (totalItems: number) => number;
};

/**
 * Reads a positive integer of the query string. MongoDB refuses a `$skip` or
 * `$limit` that is not one.
 */
const parsePositiveInteger = (value: unknown, defaultValue: number): number => {
  const parsedValue = Number.parseInt(String(value), 10);

  return parsedValue > 0 ? parsedValue : defaultValue;
};

/**
 * Extracts filters and pagination information from the request body.
 * @param req - Fastify request object.
 * @returns Object containing filters, page, pageSize, and getNumberOfPages functions.
 */
export const getFiltersAndPaginationFromBody = <T extends Filters>(
  req: FastifyRequest<{ Querystring: FiltersAndPagination<T> }>
): FiltersAndPaginationResult<T> => {
  let filters = {} as T;
  let pageSize = DEFAULT_PAGE_SIZE;
  let page = DEFAULT_PAGE;

  const query = req.query as unknown as FiltersAndPagination<T>;

  if (typeof query === 'object') {
    const {
      pageSize: pageSizeRequest,
      page: pageRequest,
      ...filtersRequest
    } = query;

    pageSize = parsePositiveInteger(pageSizeRequest, DEFAULT_PAGE_SIZE);
    page = parsePositiveInteger(pageRequest, DEFAULT_PAGE);

    if (filtersRequest && Object.keys(filtersRequest).length > 0) {
      filters = filtersRequest as T;
    }
  }

  const skip = (page - 1) * pageSize;

  const getNumberOfPages = (totalItems: number) =>
    Math.ceil(totalItems / pageSize);

  return {
    filters,
    skip,
    page,
    pageSize,
    getNumberOfPages,
  };
};
