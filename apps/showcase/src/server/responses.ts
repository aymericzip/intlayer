/** Envelope of a successful showcase API response. */
export type ApiSuccessResponse<Data> = { success: true; data: Data };

/** Envelope of every showcase API response, as the backend shaped them. */
export type ApiResponse<Data> =
  | ApiSuccessResponse<Data>
  | { success: false; error: { message: string } };

/** Paginated envelope of the project list. */
export type PaginatedApiResponse<Data> = {
  success: true;
  data: Data[];
  page: number;
  page_size: number;
  total_pages: number;
  total_items: number;
};

export const jsonResponse = <Data>(data: Data, status = 200): Response =>
  Response.json({ success: true, data } satisfies ApiResponse<Data>, {
    status,
    headers: { 'cache-control': 'no-store' },
  });

export const errorResponse = (status: number, message: string): Response =>
  Response.json(
    { success: false, error: { message } } satisfies ApiResponse<never>,
    { status, headers: { 'cache-control': 'no-store' } }
  );

export const unauthenticatedResponse = (): Response =>
  errorResponse(401, 'Authentication required');

export const notFoundResponse = (): Response =>
  errorResponse(404, 'Project not found');

export const forbiddenResponse = (): Response =>
  errorResponse(403, 'Only the project owner can do this');
