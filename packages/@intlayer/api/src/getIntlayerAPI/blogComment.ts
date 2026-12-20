import type {
  BlogCommentRoutes,
  blogCommentContract,
  DeleteBlogCommentResult,
  GetAdminBlogCommentsQuery,
  GetAdminBlogCommentsResult,
  GetBlogCommentsResult,
  ReplyToBlogCommentBody,
  ReplyToBlogCommentResult,
  SubmitBlogCommentBody,
  SubmitBlogCommentResult,
  ToggleBlogCommentLikeBody,
  ToggleBlogCommentLikeResult,
  UpdateBlogCommentStatusBody,
  UpdateBlogCommentStatusResult,
} from '@intlayer/backend-contract/blogComment';
import type { RouteEndpoints } from '@intlayer/backend-contract/defineRoute';
import { buildRouteURL } from '@intlayer/backend-contract/defineRoute';
import { editor } from '@intlayer/config/built';
import { BACKEND_URL } from '@intlayer/config/defaultValues';
import type { IntlayerConfig } from '@intlayer/types/config';
import { createEndpoint } from '../cms/createIntlayerCMS';
import { type FetcherOptions, fetcher } from '../fetcher';

/** Prefix of the routes, checked against the backend contract. */
const blogCommentGroup = {
  prefix: '/api/blog-comments',
} as const satisfies Pick<typeof blogCommentContract, 'prefix'>;

/**
 * Method and path of every route, checked against the backend contract at
 * compile time (the contract's zod schemas are never loaded).
 */
const blogCommentEndpoints = {
  submitBlogComment: { method: 'POST', path: '/' },
  getAdminBlogComments: { method: 'GET', path: '/admin' },
  getApprovedBlogComments: { method: 'GET', path: '/:blogSlug' },
  updateBlogCommentStatus: { method: 'PATCH', path: '/:commentId/status' },
  replyToBlogComment: { method: 'POST', path: '/:commentId/replies' },
  toggleBlogCommentLike: { method: 'POST', path: '/:commentId/like' },
  deleteBlogComment: { method: 'DELETE', path: '/:commentId' },
} as const satisfies RouteEndpoints<BlogCommentRoutes>;

export const getBlogCommentAPI = (
  authAPIOptions: FetcherOptions = {},
  intlayerConfig?: IntlayerConfig
) => {
  const backendURL =
    intlayerConfig?.editor?.backendURL ?? editor.backendURL ?? BACKEND_URL;

  /**
   * Public — posts a comment, or a reply when `parentId` is set. It stays
   * hidden until an admin validates it.
   */
  const submitBlogComment = async (
    body: SubmitBlogCommentBody,
    otherOptions: FetcherOptions = {}
  ) =>
    await fetcher<SubmitBlogCommentResult>(
      buildRouteURL(
        backendURL,
        blogCommentGroup,
        blogCommentEndpoints.submitBlogComment
      ),
      authAPIOptions,
      otherOptions,
      {
        method: blogCommentEndpoints.submitBlogComment.method,
        body,
      }
    );

  /**
   * Public — approved comments and replies of a post, oldest first. Pass the
   * browser's `visitorId` to get `isLiked` on each comment.
   */
  const getApprovedBlogComments = async (
    blogSlug: string,
    visitorId?: string,
    otherOptions: FetcherOptions = {}
  ) =>
    await fetcher<GetBlogCommentsResult>(
      buildRouteURL(
        backendURL,
        blogCommentGroup,
        blogCommentEndpoints.getApprovedBlogComments,
        { blogSlug }
      ),
      authAPIOptions,
      otherOptions,
      {
        method: blogCommentEndpoints.getApprovedBlogComments.method,
        params: visitorId ? { visitorId } : undefined,
      }
    );

  /**
   * Public — likes an approved comment for the visitor, or removes the like.
   */
  const toggleBlogCommentLike = async (
    commentId: string,
    body: ToggleBlogCommentLikeBody,
    otherOptions: FetcherOptions = {}
  ) =>
    await fetcher<ToggleBlogCommentLikeResult>(
      buildRouteURL(
        backendURL,
        blogCommentGroup,
        blogCommentEndpoints.toggleBlogCommentLike,
        { commentId }
      ),
      authAPIOptions,
      otherOptions,
      {
        method: blogCommentEndpoints.toggleBlogCommentLike.method,
        body,
      }
    );

  /**
   * Admin — every comment, newest first, filtered by status and/or post.
   */
  const getAdminBlogComments = async (
    params?: GetAdminBlogCommentsQuery,
    otherOptions: FetcherOptions = {}
  ) =>
    await fetcher<GetAdminBlogCommentsResult>(
      buildRouteURL(
        backendURL,
        blogCommentGroup,
        blogCommentEndpoints.getAdminBlogComments
      ),
      authAPIOptions,
      otherOptions,
      { method: blogCommentEndpoints.getAdminBlogComments.method, params }
    );

  /**
   * Admin — validates (`approved`) or hides (`rejected`) a comment.
   */
  const updateBlogCommentStatus = async (
    commentId: string,
    body: UpdateBlogCommentStatusBody,
    otherOptions: FetcherOptions = {}
  ) =>
    await fetcher<UpdateBlogCommentStatusResult>(
      buildRouteURL(
        backendURL,
        blogCommentGroup,
        blogCommentEndpoints.updateBlogCommentStatus,
        { commentId }
      ),
      authAPIOptions,
      otherOptions,
      {
        method: blogCommentEndpoints.updateBlogCommentStatus.method,
        body,
      }
    );

  /**
   * Admin — publishes a reply as the Intlayer team.
   */
  const replyToBlogComment = async (
    commentId: string,
    body: ReplyToBlogCommentBody,
    otherOptions: FetcherOptions = {}
  ) =>
    await fetcher<ReplyToBlogCommentResult>(
      buildRouteURL(
        backendURL,
        blogCommentGroup,
        blogCommentEndpoints.replyToBlogComment,
        { commentId }
      ),
      authAPIOptions,
      otherOptions,
      {
        method: blogCommentEndpoints.replyToBlogComment.method,
        body,
      }
    );

  /**
   * Admin — deletes a comment and its replies.
   */
  const deleteBlogComment = async (
    commentId: string,
    otherOptions: FetcherOptions = {}
  ) =>
    await fetcher<DeleteBlogCommentResult>(
      buildRouteURL(
        backendURL,
        blogCommentGroup,
        blogCommentEndpoints.deleteBlogComment,
        { commentId }
      ),
      authAPIOptions,
      otherOptions,
      { method: blogCommentEndpoints.deleteBlogComment.method }
    );

  return {
    submitBlogComment,
    getApprovedBlogComments,
    toggleBlogCommentLike,
    getAdminBlogComments,
    updateBlogCommentStatus,
    replyToBlogComment,
    deleteBlogComment,
  };
};

/**
 * Authenticated `blogComment` endpoint bound to an Intlayer CMS authenticator.
 *
 * Pass an authenticator created with `createIntlayerCMS`, or omit it to use
 * the build-time configuration (`@intlayer/config/built`).
 */
export const blogCommentEndpoint = createEndpoint(getBlogCommentAPI);
