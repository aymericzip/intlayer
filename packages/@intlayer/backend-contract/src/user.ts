import { z } from 'zod/mini';
import {
  activityEventSchema,
  dateTimeSchema,
  objectIdSchema,
  paginationQueryShape,
  repeatableQueryValueSchema,
} from './common';
import {
  defineRoute,
  defineRouteGroup,
  type RouteBodyInput,
  type RouteParams,
  type RouteQuerystring,
} from './defineRoute';
import {
  type PaginatedResponse,
  paginatedResponseSchema,
  type ResponseData,
  responseDataSchema,
} from './responseData';

/** Mailing lists a user can subscribe to. */
export const emailsListSchema = z.enum(['newsLetter']);

/** Mailing list names, usable as values (`EmailsList.NEWS_LETTER`). */
export const EmailsList = { NEWS_LETTER: 'newsLetter' } as const;
export type EmailsList = z.output<typeof emailsListSchema>;

/** User as returned by the API (auth provider and session internals stripped). */
export const userSchema = z.looseObject({
  id: z.string(),
  email: z.string(),
  emailVerified: z.boolean(),
  name: z.string(),
  image: z.optional(z.nullable(z.string())),
  phone: z.optional(z.string()),
  dateOfBirth: z.optional(dateTimeSchema),
  emailsList: z.optional(z.partialRecord(emailsListSchema, z.boolean())),
  /** Stripe customer id. */
  customerId: z.optional(z.string()),
  role: z.optional(z.nullable(z.string())),
  lastLoginMethod: z.optional(z.enum(['email', 'google', 'github', 'passkey'])),
  lang: z.optional(z.string()),
  lastActiveOrganizationId: z.optional(z.nullable(z.string())),
  lastActiveProjectId: z.optional(z.nullable(z.string())),
  createdAt: dateTimeSchema,
  updatedAt: dateTimeSchema,
});

export type UserAPI = z.output<typeof userSchema>;

/**
 * `clicked` opened the repository: the star is then checked on GitHub.
 * `dismissed` hides the prompt for three months.
 */
export const starPromptAnswerSchema = z.enum(['clicked', 'dismissed']);

export type StarPromptAnswer = z.output<typeof starPromptAnswerSchema>;

/** Request to star Intlayer on GitHub. */
export const starPromptSchema = z.object({ isVisible: z.boolean() });

export type StarPromptAPI = z.output<typeof starPromptSchema>;

/** Recent use of the platform by a user, for the admins. */
export const userActivitySchema = z.object({
  /** Latest known trace, within a day for the sessions. */
  lastActiveAt: z.nullable(dateTimeSchema),
  activeSessionCount: z.number(),
  /** Projects the user is a member of. */
  projectCount: z.number(),
  /** Dictionaries created by the user. */
  dictionaryCount: z.number(),
  discussionCount: z.number(),
  /** Latest traces, newest first. */
  events: z.array(activityEventSchema),
});

export type UserActivityAPI = z.output<typeof userActivitySchema>;

/** What the deletion of an account removes, for the admins. */
export const userDeletionImpactSchema = z.object({
  user: userSchema,
  /** Reasons why the account cannot be deleted; empty when it can. */
  protections: z.array(z.enum(['self', 'admin', 'demo', 'subscription'])),
  activeSessionCount: z.number(),
  lastActiveAt: z.nullable(dateTimeSchema),
  workspaces: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      memberCount: z.number(),
      /** Nobody else uses it: deleted with the account. */
      isDeletedWithAccount: z.boolean(),
      /** Shared workspace left without any admin by the deletion. */
      isLeftWithoutAdmin: z.boolean(),
      projectNames: z.array(z.string()),
      dictionaryCount: z.number(),
    })
  ),
});

export type UserDeletionImpactAPI = z.output<typeof userDeletionImpactSchema>;

/** Confirmation of an admin action on an account, kept in the audit log. */
const adminActionShape = {
  /** Email of the target account, to confirm it. */
  email: z.string().check(z.minLength(1)),
  reason: z.string().check(z.trim(), z.minLength(3), z.maxLength(500)),
};

const userIdParamsSchema = z.object({ userId: objectIdSchema });

/** REST contract of the `/api/user` routes. */
export const userContract = defineRouteGroup({
  prefix: '/api/user',
  tag: 'User',
  routes: {
    getSetupStatus: defineRoute({
      method: 'GET',
      path: '/setup',
      summary: 'Whether the instance still needs its first admin (self-hosted)',
      schemas: {
        response: {
          200: responseDataSchema(z.object({ isSetupRequired: z.boolean() })),
        },
      },
    }),
    getStarPrompt: defineRoute({
      method: 'GET',
      path: '/star-prompt',
      summary: 'Whether to ask the user to star Intlayer on GitHub',
      schemas: {
        response: { 200: responseDataSchema(starPromptSchema) },
      },
    }),
    answerStarPrompt: defineRoute({
      method: 'PUT',
      path: '/star-prompt',
      summary: 'Remember the answer of the user to the star prompt',
      schemas: {
        body: z.object({ answer: starPromptAnswerSchema }),
        response: { 200: responseDataSchema(starPromptSchema) },
      },
    }),
    getUsers: defineRoute({
      method: 'GET',
      path: '/',
      summary: 'List users (organization members, or all for admins)',
      schemas: {
        querystring: z.looseObject({
          ...paginationQueryShape,
          ids: z.optional(repeatableQueryValueSchema),
          firstName: z.optional(z.string()),
          lastName: z.optional(z.string()),
          email: z.optional(z.string()),
          emailVerified: z.optional(z.string()),
          role: z.optional(z.string()),
          search: z.optional(z.string()),
          sortBy: z.optional(z.string()),
          sortOrder: z.optional(z.string()),
          /** Admin only: list every user. */
          fetchAll: z.optional(z.enum(['true', 'false'])),
        }),
        response: { 200: paginatedResponseSchema(userSchema) },
      },
    }),
    updateUser: defineRoute({
      method: 'PUT',
      path: '/',
      summary: 'Update a user profile',
      schemas: {
        /**
         * Allow-list. `role`, `emailVerified` and `email` are honoured for
         * admins only (users change their email through the verified auth
         * flow). A new `email` is unverified unless `emailVerified` is sent.
         */
        body: z.object({
          id: objectIdSchema,
          name: z.optional(z.string().check(z.minLength(1))),
          email: z.optional(z.string().check(z.email())),
          phone: z.optional(z.string()),
          image: z.optional(z.nullable(z.string())),
          lang: z.optional(z.string()),
          emailVerified: z.optional(z.boolean()),
          role: z.optional(z.nullable(z.string())),
        }),
        response: { 200: responseDataSchema(userSchema) },
      },
    }),
    createUser: defineRoute({
      method: 'POST',
      path: '/',
      summary: 'Admin only: create a user (sign-up goes through auth)',
      schemas: {
        body: z.object({
          email: z.string().check(z.minLength(1)),
          name: z.optional(z.string()),
        }),
        response: { 200: responseDataSchema(userSchema) },
      },
    }),
    getUserById: defineRoute({
      method: 'GET',
      path: '/:userId',
      summary: 'Get a user',
      schemas: {
        params: userIdParamsSchema,
        response: { 200: responseDataSchema(userSchema) },
      },
    }),
    getUserActivity: defineRoute({
      method: 'GET',
      path: '/:userId/activity',
      summary: 'Admin only: recent activity of a user',
      schemas: {
        params: userIdParamsSchema,
        response: { 200: responseDataSchema(userActivitySchema) },
      },
    }),
    getUserByEmail: defineRoute({
      method: 'GET',
      path: '/email/:email',
      summary: 'Get a user by email',
      schemas: {
        params: z.object({ email: z.string().check(z.minLength(1)) }),
        response: { 200: responseDataSchema(userSchema) },
      },
    }),
    deleteUser: defineRoute({
      method: 'DELETE',
      path: '/:userId',
      summary: 'Delete a user',
      schemas: {
        params: userIdParamsSchema,
        response: { 200: responseDataSchema(userSchema) },
      },
    }),
    getUserDeletionImpact: defineRoute({
      method: 'GET',
      path: '/:userId/deletion-impact',
      summary: 'Signed-in admin only: what the deletion of an account removes',
      schemas: {
        params: userIdParamsSchema,
        response: { 200: responseDataSchema(userDeletionImpactSchema) },
      },
    }),
    revokeUserSessions: defineRoute({
      method: 'POST',
      path: '/:userId/revoke-sessions',
      summary: 'Signed-in admin only: close every session of a user',
      schemas: {
        params: userIdParamsSchema,
        body: z.object(adminActionShape),
        response: {
          200: responseDataSchema(
            z.object({ revokedSessionCount: z.number() })
          ),
        },
      },
    }),
    deleteUserAccount: defineRoute({
      method: 'POST',
      path: '/:userId/delete-account',
      summary:
        'Signed-in admin only: delete a user with their sessions and the workspaces nobody else uses',
      schemas: {
        params: userIdParamsSchema,
        body: z.object({
          ...adminActionShape,
          /** Exactly the workspaces deleted with the account. */
          organizationIds: z.array(objectIdSchema),
        }),
        response: {
          200: responseDataSchema(
            z.object({ deletedOrganizationIds: z.array(z.string()) })
          ),
        },
      },
    }),
    verifyEmailStatusSSE: defineRoute({
      method: 'GET',
      path: '/verify-email-status/:userId',
      summary: 'Email verification status (server-sent events stream)',
      schemas: {
        params: userIdParamsSchema,
      },
    }),
    uploadAvatar: defineRoute({
      method: 'POST',
      path: '/avatar',
      summary: 'Upload the avatar of the signed-in user (raw image body)',
      schemas: {
        response: { 200: responseDataSchema(userSchema) },
      },
    }),
  },
});

/** Route definitions of the `/api/user` group, by name. */
export type UserRoutes = (typeof userContract)['routes'];

export type GetSetupStatusResult = ResponseData<{ isSetupRequired: boolean }>;
export type GetStarPromptResult = ResponseData<StarPromptAPI>;
export type AnswerStarPromptBody = RouteBodyInput<
  UserRoutes['answerStarPrompt']
>;
export type GetUsersParams = RouteQuerystring<UserRoutes['getUsers']>;
export type GetUsersResult = PaginatedResponse<UserAPI>;
export type UpdateUserBody = RouteBodyInput<UserRoutes['updateUser']>;
export type UpdateUserResult = ResponseData<UserAPI>;
export type CreateUserBody = RouteBodyInput<UserRoutes['createUser']>;
export type CreateUserResult = ResponseData<UserAPI>;
export type GetUserByIdParams = RouteParams<UserRoutes['getUserById']>;
export type GetUserByIdResult = ResponseData<UserAPI>;
export type GetUserActivityResult = ResponseData<UserActivityAPI>;
export type GetUserByEmailParams = RouteParams<UserRoutes['getUserByEmail']>;
export type GetUserByEmailResult = ResponseData<UserAPI>;
export type DeleteUserParams = RouteParams<UserRoutes['deleteUser']>;
export type DeleteUserResult = ResponseData<UserAPI>;
export type GetUserDeletionImpactResult = ResponseData<UserDeletionImpactAPI>;
export type RevokeUserSessionsBody = RouteBodyInput<
  UserRoutes['revokeUserSessions']
>;
export type RevokeUserSessionsResult = ResponseData<{
  revokedSessionCount: number;
}>;
export type DeleteUserAccountBody = RouteBodyInput<
  UserRoutes['deleteUserAccount']
>;
export type DeleteUserAccountResult = ResponseData<{
  deletedOrganizationIds: string[];
}>;
export type UploadUserAvatarResult = ResponseData<UserAPI>;
