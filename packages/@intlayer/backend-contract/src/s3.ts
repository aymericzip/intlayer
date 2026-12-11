import { z } from 'zod/mini';
import { defineRoute, defineRouteGroup } from './defineRoute';

/**
 * REST contract of the `/s3` route: the backend streams the bucket's public
 * files (avatars, pictures, screenshots, assets), so browsers never reach the
 * bucket itself.
 */
export const s3Contract = defineRouteGroup({
  prefix: '/s3',
  tag: 'S3',
  routes: {
    getS3Object: defineRoute({
      method: 'GET',
      path: '/*',
      summary: 'Public file of the bucket (avatar, picture, screenshot, asset)',
      description:
        'Streams the object stored under the path, if its key is public. Answers 304 to a matching `If-None-Match`.',
      schemas: {
        params: z.object({
          /** Object key, e.g. `avatars/<userId>.jpg`. */
          '*': z.string(),
        }),
      },
    }),
  },
});

/** Route definitions of the `/s3` group, by name. */
export type S3Routes = (typeof s3Contract)['routes'];
