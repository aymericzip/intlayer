import { Marketplace_Origin } from '@intlayer/design-system/routes';
import type { z } from 'zod/mini';
import type { PaginatedResponse, ResponseData } from '#/types/reviewer';
import { type ApiMessageKey, getApiMessage } from './apiMessages';
import { getSessionUser } from './backend';
import type { SessionUser } from './types';

const NO_STORE_HEADERS = { 'cache-control': 'no-store' };

export const jsonResponse = <Data>(
  data: Data,
  { status = 200, message }: { status?: number; message?: string } = {}
): Response =>
  Response.json({ success: true, data, message } satisfies ResponseData<Data>, {
    status,
    headers: NO_STORE_HEADERS,
  });

export const paginatedResponse = <Item>(
  items: Item[],
  { page, pageSize, totalItems }: Pagination & { totalItems: number }
): Response =>
  Response.json(
    {
      success: true,
      data: items,
      page,
      page_size: pageSize,
      total_pages: Math.ceil(totalItems / pageSize),
      total_items: totalItems,
    } satisfies PaginatedResponse<Item>,
    { headers: NO_STORE_HEADERS }
  );

export const errorResponse = (status: number, message: string): Response =>
  Response.json(
    {
      success: false,
      data: null,
      error: { message },
    } satisfies ResponseData<never>,
    { status, headers: NO_STORE_HEADERS }
  );

/** Error response whose message is in the visitor's locale. */
export const localizedErrorResponse = async (
  request: Request,
  status: number,
  key: ApiMessageKey
): Promise<Response> =>
  errorResponse(status, await getApiMessage(request, key));

/** Origins a cookie-authenticated write may come from: the app's own. */
const isSameOriginRequest = (request: Request): boolean => {
  const origin = request.headers.get('origin');

  // Browsers send `Origin` on every cross-origin fetch: a request without one
  // is a navigation or a same-origin GET
  if (!origin) return true;

  const requestHost = new URL(request.url).host;

  try {
    const originUrl = new URL(origin);

    return (
      originUrl.host === requestHost ||
      originUrl.origin === new URL(Marketplace_Origin).origin
    );
  } catch {
    return false;
  }
};

/**
 * The signed-in user of a request, or the response to send instead: 401 when
 * signed out, 403 for a request sent from another origin (the session cookie
 * is shared with every `intlayer.org` subdomain).
 */
export const requireSessionUser = async (
  request: Request
): Promise<{ user: SessionUser } | { response: Response }> => {
  // Every method: a cross-origin GET cannot read the answer, but could
  // still trigger its side effects
  if (!isSameOriginRequest(request)) {
    return {
      response: await localizedErrorResponse(request, 403, 'permissionDenied'),
    };
  }

  const user = await getSessionUser(request);

  if (!user) {
    return {
      response: await localizedErrorResponse(
        request,
        401,
        'authenticationRequired'
      ),
    };
  }

  return { user };
};

/** Same as `requireSessionUser`, for the admins only. */
export const requireAdminUser = async (
  request: Request
): Promise<{ user: SessionUser } | { response: Response }> => {
  const result = await requireSessionUser(request);

  if ('response' in result) return result;
  if (result.user.role !== 'admin') {
    return {
      response: await localizedErrorResponse(request, 403, 'permissionDenied'),
    };
  }

  return result;
};

/**
 * Parses and validates a JSON body.
 *
 * @returns The data, or the 400 response naming the first invalid field.
 */
export const parseJsonBody = async <Schema extends z.ZodMiniType>(
  request: Request,
  schema: Schema
): Promise<{ data: z.output<Schema> } | { response: Response }> => {
  const body: unknown = await request.json().catch(() => undefined);
  const result = schema.safeParse(body);

  if (!result.success) {
    const issue = result.error.issues[0];
    const path = issue?.path.join('.');

    return {
      response: errorResponse(
        400,
        `${path ? `${path}: ` : ''}${issue?.message ?? 'Invalid request body'}`
      ),
    };
  }

  return { data: result.data };
};

export type Pagination = { page: number; pageSize: number };

const toPositiveInteger = (
  value: string | null,
  fallbackValue: number,
  maximum: number
): number => {
  const parsed = Number(value);

  if (!Number.isInteger(parsed) || parsed < 1) return fallbackValue;

  return Math.min(parsed, maximum);
};

/** `page` and `pageSize` of a query string, bounded. */
export const getPagination = (
  searchParams: URLSearchParams,
  defaultPageSize = 20
): Pagination => ({
  page: toPositiveInteger(searchParams.get('page'), 1, 10_000),
  pageSize: toPositiveInteger(
    searchParams.get('pageSize'),
    defaultPageSize,
    100
  ),
});

/** Number of a query string; `undefined` when absent or not a number. */
export const getNumberParam = (
  searchParams: URLSearchParams,
  name: string
): number | undefined => {
  const value = searchParams.get(name);

  if (value === null || value === '') return undefined;

  const parsed = Number(value);

  return Number.isFinite(parsed) ? parsed : undefined;
};
