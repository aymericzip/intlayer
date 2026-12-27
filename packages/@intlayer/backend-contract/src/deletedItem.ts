import { z } from 'zod/mini';
import { objectIdSchema } from './common';
import { defineRoute, defineRouteGroup, type RouteParams } from './defineRoute';
import { type ResponseData, responseDataSchema } from './responseData';

/** REST contract of the `/api/deleted-item` routes. */
export const deletedItemContract = defineRouteGroup({
  prefix: '/api/deleted-item',
  tag: 'Deleted item',
  routes: {
    restoreDeletedItem: defineRoute({
      method: 'POST',
      path: '/:deletedItemId/restore',
      summary: 'Undo a recent deletion, with the `undo.id` of its response',
      schemas: {
        params: z.object({ deletedItemId: objectIdSchema }),
        response: { 200: responseDataSchema(z.null()) },
      },
    }),
  },
});

/** Route definitions of the `/api/deleted-item` group, by name. */
export type DeletedItemRoutes = (typeof deletedItemContract)['routes'];

export type RestoreDeletedItemParams = RouteParams<
  DeletedItemRoutes['restoreDeletedItem']
>;
export type RestoreDeletedItemResult = ResponseData<null>;
