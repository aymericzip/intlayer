import { z } from 'zod/mini';
import { defineRoute, defineRouteGroup } from './defineRoute';
import { type ResponseData, responseDataSchema } from './responseData';

const serviceStateSchema = z.enum([
  'connected',
  /** Its environment variables are missing. */
  'not-configured',
  /** Configured, but it refuses the connection or the credentials. */
  'unreachable',
]);

const instanceServicesSchema = z.object({
  /** Live translations and background jobs. */
  redis: serviceStateSchema,
  /** Screenshots, assets and avatars. */
  s3: serviceStateSchema,
});

/** REST contract of the `/api/instance` routes (self-hosted only). */
export const instanceContract = defineRouteGroup({
  prefix: '/api/instance',
  tag: 'Instance',
  routes: {
    getInstanceServices: defineRoute({
      method: 'GET',
      path: '/services',
      summary: 'Connection state of the optional services (self-hosted)',
      schemas: {
        response: { 200: responseDataSchema(instanceServicesSchema) },
      },
    }),
  },
});

/** Route definitions of the `/api/instance` group, by name. */
export type InstanceRoutes = (typeof instanceContract)['routes'];

export type ServiceState = z.output<typeof serviceStateSchema>;
export type InstanceServices = z.output<typeof instanceServicesSchema>;
export type InstanceService = keyof InstanceServices;
export type GetInstanceServicesResult = ResponseData<InstanceServices>;
