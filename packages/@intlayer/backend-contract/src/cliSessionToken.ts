import { z } from 'zod/mini';
import { dateTimeSchema, typedStringSchema } from './common';
import { defineRoute, defineRouteGroup } from './defineRoute';
import { type OrganizationAPI, organizationSchema } from './organization';
import {
  type EnvironmentAPI,
  environmentSchema,
  type ProjectAPI,
  projectSchema,
} from './project';
import { type ResponseData, responseDataSchema } from './responseData';
import type { Permission } from './session';
import { type UserAPI, userSchema } from './user';

/**
 * What a session token reaches: everything its user can, the organization, or
 * only the project selected when it was issued.
 */
export const CLI_SESSION_SCOPES = ['user', 'organization', 'project'] as const;

export type CliSessionScope = (typeof CLI_SESSION_SCOPES)[number];

/**
 * Headers aiming a request at a project and an environment, by id, without
 * changing the ones selected in the session.
 */
export const PROJECT_ID_HEADER = 'x-intlayer-project-id';
export const ENVIRONMENT_ID_HEADER = 'x-intlayer-environment-id';

/** REST contract of the CLI session routes (`intlayer login`). */
export const cliSessionTokenContract = defineRouteGroup({
  prefix: '/api/cli-session',
  tag: 'CLI session',
  routes: {
    createCliSessionToken: defineRoute({
      method: 'POST',
      path: '/',
      summary: 'Issue a two-week token for the CLI login handoff',
      schemas: {
        // Older versions of Studio send no body: the scope is then `user`
        body: z.nullish(
          z.object({ scope: z.optional(z.enum(CLI_SESSION_SCOPES)) })
        ),
        response: {
          200: responseDataSchema(
            z.object({ token: z.string(), expiresAt: dateTimeSchema })
          ),
        },
      },
    }),
    revokeCliSession: defineRoute({
      method: 'DELETE',
      path: '/',
      summary: 'Revoke the CLI session token sending the request',
      schemas: { response: { 200: responseDataSchema(z.null()) } },
    }),
    getCliSessionMe: defineRoute({
      method: 'GET',
      path: '/me',
      summary:
        'User, organization, project and environment bound to the CLI session token',
      schemas: {
        response: {
          200: responseDataSchema(
            z.object({
              project: projectSchema,
              // Optional: backends before 9.6 only return the project
              user: z.optional(z.nullable(userSchema)),
              organization: z.optional(z.nullable(organizationSchema)),
              /** Selected environment; backends before 9.13 do not return it. */
              environment: z.optional(z.nullable(environmentSchema)),
              /** Of the session or access key; missing on older backends. */
              permissions: z.optional(z.array(typedStringSchema<Permission>())),
              /** Of a session token; missing on older backends. */
              scope: z.optional(z.enum(CLI_SESSION_SCOPES)),
              expiresAt: z.optional(dateTimeSchema),
            })
          ),
        },
      },
    }),
  },
});

/** Route definitions of the CLI session group, by name. */
export type CliSessionTokenRoutes = (typeof cliSessionTokenContract)['routes'];

export type CreateCliSessionTokenBody = { scope?: CliSessionScope };
export type RevokeCliSessionResult = ResponseData<null>;
export type CreateCliSessionTokenResult = ResponseData<{
  token: string;
  expiresAt: string;
}>;
export type GetCliSessionMeResult = ResponseData<{
  project: ProjectAPI;
  user?: UserAPI | null;
  organization?: OrganizationAPI | null;
  environment?: EnvironmentAPI | null;
  permissions?: Permission[];
  scope?: CliSessionScope;
  expiresAt?: string;
}>;
