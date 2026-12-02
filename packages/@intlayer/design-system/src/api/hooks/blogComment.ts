'use client';

import type {
  BlogCommentStatus,
  GetAdminBlogCommentsQuery,
  ReplyToBlogCommentBody,
  SubmitBlogCommentBody,
} from '@intlayer/backend-contract/blogComment';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useBlogCommentAPI } from '../useIntlayerAPI';
import { type AppQueryOptions, useAppQuery } from './utils';

/** Root key of every blog comment query, invalidated after each mutation. */
const BLOG_COMMENTS_QUERY_KEY = 'blog-comments';

/** Public — validated comments and replies of a blog post. */
export const useGetApprovedBlogComments = (
  blogSlug: string,
  options?: AppQueryOptions
) => {
  const blogCommentAPI = useBlogCommentAPI();

  return useAppQuery({
    queryKey: [BLOG_COMMENTS_QUERY_KEY, 'approved', blogSlug],
    queryFn: ({ signal }) =>
      blogCommentAPI.getApprovedBlogComments(blogSlug, { signal }),
    enabled: Boolean(blogSlug),
    ...options,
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
