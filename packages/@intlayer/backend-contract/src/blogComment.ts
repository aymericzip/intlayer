import { z } from 'zod/mini';
import { objectIdSchema, paginationQueryShape } from './common';
import {
  defineRoute,
  defineRouteGroup,
  type RouteBodyInput,
} from './defineRoute';
import {
  type PaginatedResponse,
  paginatedResponseSchema,
  type ResponseData,
  responseDataSchema,
} from './responseData';

/**
 * Moderation status of a blog comment. New comments start `pending`;
 * `rejected` is shown as "hidden" in the UIs: a hidden comment (and its
 * replies) can be validated again.
 */
export const blogCommentStatusSchema = z.enum([
  'pending',
  'approved',
  'rejected',
]);

/** Comment as shown publicly (author email stripped). */
export const blogCommentPublicSchema = z.looseObject({
  id: z.string(),
  blogSlug: z.string(),
  /** Comment this one replies to; `null` for a top-level comment. */
  parentId: z.nullable(z.string()),
  authorName: z.string(),
  content: z.string(),
  status: blogCommentStatusSchema,
  /** Reply written by an Intlayer admin. */
  isAdminReply: z.boolean(),
  likeCount: z.number(),
  /** Whether the visitor passed as `visitorId` liked it (public listing). */
  isLiked: z.optional(z.boolean()),
  createdAt: z.string(),
  updatedAt: z.string(),
});

/** Comment as shown to admins. */
export const blogCommentSchema = z.looseObject({
  ...blogCommentPublicSchema.shape,
  authorEmail: z.string(),
});

/** Admin listing item: the comment plus the comment it replies to. */
export const blogCommentAdminItemSchema = z.looseObject({
  ...blogCommentSchema.shape,
  parent: z.nullable(
    z.object({
      id: z.string(),
      authorName: z.string(),
      content: z.string(),
      status: blogCommentStatusSchema,
    })
  ),
});

const commentIdParamsSchema = z.object({ commentId: objectIdSchema });

/**
 * Anonymous id a browser keeps to like comments (a random UUID). Only its
 * hash is stored.
 */
const visitorIdSchema = z.uuid();

/** Like state of a comment for the visitor who toggled it. */
export const blogCommentLikeSchema = z.object({
  likeCount: z.number(),
  isLiked: z.boolean(),
});

/** REST contract of the `/api/blog-comments` routes. */
export const blogCommentContract = defineRouteGroup({
  prefix: '/api/blog-comments',
  tag: 'Blog comment',
  routes: {
    submitBlogComment: defineRoute({
      method: 'POST',
      path: '/',
      summary: 'Submit a comment or a reply on a blog post (moderated)',
      schemas: {
        body: z.object({
          blogSlug: z.string().check(z.minLength(1), z.maxLength(300)),
          /** Comment to reply to: must be an approved comment of the post. */
          parentId: z.optional(objectIdSchema),
          authorName: z.string().check(z.minLength(1), z.maxLength(100)),
          authorEmail: z.string().check(z.email(), z.maxLength(254)),
          content: z.string().check(z.minLength(1), z.maxLength(5000)),
        }),
        response: { 201: responseDataSchema(blogCommentPublicSchema) },
      },
    }),
    getAdminBlogComments: defineRoute({
      method: 'GET',
      path: '/admin',
      summary: 'Admin only: list comments by status or post',
      schemas: {
        querystring: z.object({
          ...paginationQueryShape,
          blogSlug: z.optional(z.string()),
          status: z.optional(blogCommentStatusSchema),
        }),
        response: {
          200: paginatedResponseSchema(blogCommentAdminItemSchema),
        },
      },
    }),
    getApprovedBlogComments: defineRoute({
      method: 'GET',
      path: '/:blogSlug',
      summary: 'Approved comments of a blog post',
      schemas: {
        params: z.object({ blogSlug: z.string() }),
        querystring: z.object({ visitorId: z.optional(visitorIdSchema) }),
        response: {
          200: responseDataSchema(z.array(blogCommentPublicSchema)),
        },
      },
    }),
    updateBlogCommentStatus: defineRoute({
      method: 'PATCH',
      path: '/:commentId/status',
      summary: 'Admin only: validate or hide a comment',
      schemas: {
        params: commentIdParamsSchema,
        body: z.object({ status: blogCommentStatusSchema }),
        response: { 200: responseDataSchema(blogCommentSchema) },
      },
    }),
    replyToBlogComment: defineRoute({
      method: 'POST',
      path: '/:commentId/replies',
      summary: 'Admin only: reply to a comment as the Intlayer team',
      schemas: {
        params: commentIdParamsSchema,
        body: z.object({
          content: z.string().check(z.minLength(1), z.maxLength(5000)),
        }),
        response: { 201: responseDataSchema(blogCommentSchema) },
      },
    }),
    toggleBlogCommentLike: defineRoute({
      method: 'POST',
      path: '/:commentId/like',
      summary: 'Like an approved comment, or remove the like',
      schemas: {
        params: commentIdParamsSchema,
        body: z.object({ visitorId: visitorIdSchema }),
        response: { 200: responseDataSchema(blogCommentLikeSchema) },
      },
    }),
    deleteBlogComment: defineRoute({
      method: 'DELETE',
      path: '/:commentId',
      summary: 'Admin only: delete a comment and its replies',
      schemas: {
        params: commentIdParamsSchema,
        response: { 200: responseDataSchema(z.null()) },
      },
    }),
  },
});

/** Route definitions of the `/api/blog-comments` group, by name. */
export type BlogCommentRoutes = (typeof blogCommentContract)['routes'];

export type BlogCommentStatus = z.output<typeof blogCommentStatusSchema>;
export type BlogCommentPublicAPI = z.output<typeof blogCommentPublicSchema>;
export type BlogCommentAPI = z.output<typeof blogCommentSchema>;
export type SubmitBlogCommentBody = RouteBodyInput<
  BlogCommentRoutes['submitBlogComment']
>;
export type SubmitBlogCommentResult = ResponseData<BlogCommentPublicAPI>;
export type GetBlogCommentsResult = ResponseData<BlogCommentPublicAPI[]>;
export type BlogCommentAdminItem = z.output<typeof blogCommentAdminItemSchema>;
export type GetAdminBlogCommentsResult =
  PaginatedResponse<BlogCommentAdminItem>;
export type UpdateBlogCommentStatusBody = RouteBodyInput<
  BlogCommentRoutes['updateBlogCommentStatus']
>;
export type UpdateBlogCommentStatusResult = ResponseData<BlogCommentAPI>;
export type ReplyToBlogCommentBody = RouteBodyInput<
  BlogCommentRoutes['replyToBlogComment']
>;
export type ReplyToBlogCommentResult = ResponseData<BlogCommentAPI>;
export type DeleteBlogCommentResult = ResponseData<null>;
export type BlogCommentLike = z.output<typeof blogCommentLikeSchema>;
export type ToggleBlogCommentLikeBody = RouteBodyInput<
  BlogCommentRoutes['toggleBlogCommentLike']
>;
export type ToggleBlogCommentLikeResult = ResponseData<BlogCommentLike>;
/** Admin listing filters (`page` / `pageSize` as sent on the query string). */
export type GetAdminBlogCommentsQuery = {
  blogSlug?: string;
  status?: BlogCommentStatus;
  page?: string;
  pageSize?: string;
};
