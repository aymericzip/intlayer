'use client';

import type {
  BlogCommentStatus,
  GetAdminBlogCommentsQuery,
  GetBlogCommentsResult,
  ReplyToBlogCommentBody,
  SubmitBlogCommentBody,
} from '@intlayer/backend-contract/blogComment';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useBlogCommentAPI } from '../useIntlayerAPI';
import { type AppQueryOptions, useAppQuery } from './utils';

/** Root key of every blog comment query, invalidated after each mutation. */
const BLOG_COMMENTS_QUERY_KEY = 'blog-comments';

/** Key of the public comment lists, all posts and visitors included. */
const APPROVED_BLOG_COMMENTS_QUERY_KEY = [
  BLOG_COMMENTS_QUERY_KEY,
  'approved',
] as const;

/**
 * Public — approved comments and replies of a blog post. With `visitorId`,
 * each comment says whether that visitor liked it.
 */
export const useGetApprovedBlogComments = (
  blogSlug: string,
  visitorId?: string,
  options?: AppQueryOptions
) => {
  const blogCommentAPI = useBlogCommentAPI();

  return useAppQuery({
    queryKey: [...APPROVED_BLOG_COMMENTS_QUERY_KEY, blogSlug, visitorId],
    queryFn: ({ signal }) =>
      blogCommentAPI.getApprovedBlogComments(blogSlug, visitorId, { signal }),
    enabled: Boolean(blogSlug),
    ...options,
  });
};

/**
 * Public — likes a comment for the visitor, or removes the like. The new
 * count is written into the cached comment lists, without a refetch.
 */
export const useToggleBlogCommentLike = () => {
  const blogCommentAPI = useBlogCommentAPI();
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: [BLOG_COMMENTS_QUERY_KEY, 'like'],
    meta: { signal: 'blog_comment_like_toggled' },
    mutationFn: ({
      commentId,
      visitorId,
    }: {
      commentId: string;
      visitorId: string;
    }) => blogCommentAPI.toggleBlogCommentLike(commentId, { visitorId }),
    onSuccess: (result, { commentId }) => {
      const likeState = result.data;

      if (!likeState) return;

      queryClient.setQueriesData<GetBlogCommentsResult>(
        { queryKey: APPROVED_BLOG_COMMENTS_QUERY_KEY },
        (commentList) =>
          commentList?.data
            ? {
                ...commentList,
                data: commentList.data.map((comment) =>
                  comment.id === commentId
                    ? { ...comment, ...likeState }
                    : comment
                ),
              }
            : commentList
      );
    },
  });
};

/** Admin — comments filtered by status and/or post, newest first. */
export const useGetAdminBlogComments = (
  params?: GetAdminBlogCommentsQuery,
  options?: AppQueryOptions
) => {
  const blogCommentAPI = useBlogCommentAPI();

  return useAppQuery({
    queryKey: [BLOG_COMMENTS_QUERY_KEY, 'admin', params],
    queryFn: ({ signal }) =>
      blogCommentAPI.getAdminBlogComments(params, { signal }),
    requireUser: true,
    ...options,
  });
};

/** Public — posts a comment, or a reply when `parentId` is set. */
export const useSubmitBlogComment = () => {
  const blogCommentAPI = useBlogCommentAPI();

  return useMutation({
    mutationKey: [BLOG_COMMENTS_QUERY_KEY, 'submit'],
    meta: { signal: 'blog_comment_submitted' },
    mutationFn: (body: SubmitBlogCommentBody) =>
      blogCommentAPI.submitBlogComment(body),
  });
};

/** Admin — validates (`approved`) or hides (`rejected`) a comment. */
export const useUpdateBlogCommentStatus = () => {
  const blogCommentAPI = useBlogCommentAPI();
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: [BLOG_COMMENTS_QUERY_KEY, 'status'],
    mutationFn: ({
      commentId,
      status,
    }: {
      commentId: string;
      status: BlogCommentStatus;
    }) => blogCommentAPI.updateBlogCommentStatus(commentId, { status }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: [BLOG_COMMENTS_QUERY_KEY] }),
  });
};

/** Admin — publishes a reply as the Intlayer team. */
export const useReplyToBlogComment = () => {
  const blogCommentAPI = useBlogCommentAPI();
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: [BLOG_COMMENTS_QUERY_KEY, 'reply'],
    mutationFn: ({
      commentId,
      ...body
    }: ReplyToBlogCommentBody & { commentId: string }) =>
      blogCommentAPI.replyToBlogComment(commentId, body),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: [BLOG_COMMENTS_QUERY_KEY] }),
  });
};

/** Admin — deletes a comment and its replies. */
export const useDeleteBlogComment = () => {
  const blogCommentAPI = useBlogCommentAPI();
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: [BLOG_COMMENTS_QUERY_KEY, 'delete'],
    mutationFn: (commentId: string) =>
      blogCommentAPI.deleteBlogComment(commentId),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: [BLOG_COMMENTS_QUERY_KEY] }),
  });
};
