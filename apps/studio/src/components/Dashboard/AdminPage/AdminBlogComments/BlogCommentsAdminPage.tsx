import type {
  BlogCommentAdminItem,
  BlogCommentStatus,
  GetAdminBlogCommentsResult,
} from '@intlayer/backend-contract/blogComment';
import {
  useDeleteBlogComment,
  useGetAdminBlogComments,
  useReplyToBlogComment,
  useUpdateBlogCommentStatus,
} from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { ConfirmModal } from '@intlayer/design-system/confirm-modal';
import { Container } from '@intlayer/design-system/container';
import {
  Website_Blog_Path,
  Website_Origin,
} from '@intlayer/design-system/routes';
import { Tag, type TagColor } from '@intlayer/design-system/tag';
import { TextArea } from '@intlayer/design-system/text-area';
import {
  Check,
  ExternalLink,
  EyeOff,
  Heart,
  MessageSquare,
  MessageSquareReply,
  Trash2,
  X,
} from 'lucide-react';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useDate } from 'react-intlayer/format';
import { EmptyState } from '#components/EmptyState/EmptyState';
import { FilterPills } from '#components/Filters/FilterPills';
import { Link } from '#components/Link/Link';
import { ListPagination } from '#components/ListPagination/ListPagination';
import { PageError } from '#components/PageStates/PageStates';
import { Skeleton, SkeletonPanel, SkeletonText } from '#components/Skeleton';
import { useSearchParamState } from '#hooks/useSearchParamState';

/** Status tabs, in display order (`all` lists every comment). */
const STATUS_FILTERS = [
  'pending',
  'approved',
  'rejected',
  'all',
] as const satisfies readonly (BlogCommentStatus | 'all')[];

type StatusFilter = (typeof STATUS_FILTERS)[number];

/** Narrow a search-param value to a {@link StatusFilter}. */
const toStatusFilter = (value: string | undefined): StatusFilter =>
  STATUS_FILTERS.find((status) => status === value) ?? 'pending';

const STATUS_TAG_COLORS = {
  pending: 'warning',
  approved: 'success',
  rejected: 'neutral',
} as const satisfies Record<BlogCommentStatus, TagColor>;

/** Public URL of a blog post on the website. */
const getBlogPostURL = (blogSlug: string): string =>
  `${Website_Origin}${Website_Blog_Path}/${blogSlug}`;

type BlogCommentCardProps = {
  comment: BlogCommentAdminItem;
  onFilterByPost: (blogSlug: string) => void;
};

/** One comment with its reply context and moderation actions. */
const BlogCommentCard: FC<BlogCommentCardProps> = ({
  comment,
  onFilterByPost,
}) => {
  const formatDate = useDate();
  const {
    statusFilters,
    inReplyTo,
    teamReply,
    viewPost,
    actions,
    replyPlaceholder,
    replyValidatesParent,
    parentHidden,
    likeCount,
  } = useIntlayer('blog-comments-admin-page');

  const [isReplying, setIsReplying] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [replyContent, setReplyContent] = useState('');

  const { mutate: updateStatus, isPending: isUpdatingStatus } =
    useUpdateBlogCommentStatus();
  const { mutate: replyToComment, isPending: isReplyPending } =
    useReplyToBlogComment();
  const { mutate: deleteComment, isPending: isDeleting } =
    useDeleteBlogComment();

  const isParentHidden =
    comment.parent !== null && comment.parent.status !== 'approved';

  const handlePublishReply = () => {
    const content = replyContent.trim();

    if (!content) return;

    replyToComment(
      { commentId: comment.id, content },
      {
        onSuccess: () => {
          setReplyContent('');
          setIsReplying(false);
        },
      }
    );
  };

  return (
    <Container
      roundedSize="2xl"
      border
      borderColor="neutral"
      padding="md"
      gap="sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <span className="font-semibold">{comment.authorName}</span>
          <span className="truncate text-xs text-neutral">
            {comment.authorEmail}
          </span>
          <Tag
            size="xs"
            roundedSize="full"
            color={STATUS_TAG_COLORS[comment.status]}
          >
            {statusFilters[comment.status]}
          </Tag>
          {comment.isAdminReply && (
            <Tag size="xs" roundedSize="full" color="text">
              {teamReply}
            </Tag>
          )}
        </div>
        <div className="flex items-center gap-3 text-xs whitespace-nowrap text-neutral">
          <span
            className="flex items-center gap-1"
            title={likeCount({ count: comment.likeCount }).value}
          >
            <Heart aria-hidden className="size-3.5" />
            <span className="tabular-nums">{comment.likeCount}</span>
          </span>
          <time dateTime={comment.createdAt}>
            {formatDate(comment.createdAt, 'short')}
          </time>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-xs">
        <Button
          label={comment.blogSlug}
          variant="link"
          color="text"
          size="sm"
          className="font-mono"
          onClick={() => onFilterByPost(comment.blogSlug)}
        >
          {comment.blogSlug}
        </Button>
        <Link
          to={getBlogPostURL(comment.blogSlug)}
          label={viewPost.value}
          color="neutral"
          isExternalLink
        >
          <ExternalLink className="size-3" />
        </Link>
      </div>

      {comment.parent && (
        <blockquote className="border-s-2 border-neutral/40 ps-3 text-sm text-neutral">
          <p className="text-xs font-medium">
            {inReplyTo({ authorName: comment.parent.authorName })}
          </p>
          <p className="line-clamp-3 whitespace-pre-wrap">
            {comment.parent.content}
          </p>
          {isParentHidden && (
            <p className="mt-1 text-xs text-warning">{parentHidden}</p>
          )}
        </blockquote>
      )}

      <p className="text-sm whitespace-pre-wrap">{comment.content}</p>

      <div className="flex flex-wrap items-center gap-2 pt-1">
        {comment.status !== 'approved' && (
          <Button
            label={actions.validate.value}
            variant="outline"
            color="success"
            size="sm"
            Icon={Check}
            isLoading={isUpdatingStatus}
            onClick={() =>
              updateStatus({ commentId: comment.id, status: 'approved' })
            }
          >
            {actions.validate}
          </Button>
        )}
        {comment.status !== 'rejected' && (
          <Button
            label={actions.hide.value}
            variant="outline"
            color="neutral"
            size="sm"
            Icon={EyeOff}
            isLoading={isUpdatingStatus}
            onClick={() =>
              updateStatus({ commentId: comment.id, status: 'rejected' })
            }
          >
            {actions.hide}
          </Button>
        )}
        {!isReplying && (
          <Button
            label={actions.reply.value}
            variant="hoverable"
            color="text"
            size="sm"
            Icon={MessageSquareReply}
            onClick={() => setIsReplying(true)}
          >
            {actions.reply}
          </Button>
        )}
        <div className="ms-auto flex items-center gap-2">
          <Button
            label={actions.delete.value}
            variant="hoverable"
            color="error"
            size="sm"
            Icon={Trash2}
            onClick={() => setIsConfirmingDelete(true)}
          >
            {actions.delete}
          </Button>
          <ConfirmModal
            isOpen={isConfirmingDelete}
            onClose={() => setIsConfirmingDelete(false)}
            onConfirm={() =>
              deleteComment(comment.id, {
                onSettled: () => setIsConfirmingDelete(false),
              })
            }
            title={actions.delete}
            description={comment.content}
            confirmLabel={actions.confirmDelete.value}
            isDestructive
            isLoading={isDeleting}
          />
        </div>
      </div>

      {isReplying && (
        <div className="flex flex-col gap-2 pt-2">
          <TextArea
            value={replyContent}
            onChange={(event) => setReplyContent(event.target.value)}
            placeholder={replyPlaceholder.value}
            aria-label={actions.reply.value}
            maxLength={5000}
            rows={3}
          />
          {comment.status === 'pending' && (
            <p className="text-xs text-neutral">{replyValidatesParent}</p>
          )}
          <div className="flex items-center gap-2">
            <Button
              label={actions.publishReply.value}
              variant="default"
              color="text"
              size="sm"
              isLoading={isReplyPending}
              disabled={!replyContent.trim()}
              onClick={handlePublishReply}
            >
              {actions.publishReply}
            </Button>
            <Button
              label={actions.cancel.value}
              variant="hoverable"
              color="text"
              size="sm"
              onClick={() => {
                setIsReplying(false);
                setReplyContent('');
              }}
            >
              {actions.cancel}
            </Button>
          </div>
        </div>
      )}
    </Container>
  );
};

/**
 * Admin moderation queue of the blog comments: validate, hide, reply as the
 * Intlayer team, or delete a comment with its replies.
 */
export const BlogCommentsAdminPageContent: FC = () => {
  const {
    statusFilters,
    title,
    description,
    filteredByPost,
    clearPostFilter,
    noComments,
    loadingError,
  } = useIntlayer('blog-comments-admin-page');

  const { params, setParam, setParams } = useSearchParamState({
    status: { type: 'string', fallbackValue: 'pending' },
    blogSlug: { type: 'string', fallbackValue: undefined },
    page: { type: 'number', fallbackValue: 1 },
    pageSize: { type: 'number', fallbackValue: 20 },
  });

  const statusFilter = toStatusFilter(params.status);
  const blogSlug = params.blogSlug || undefined;

  const commentsQuery = useGetAdminBlogComments({
    ...(statusFilter === 'all' ? {} : { status: statusFilter }),
    ...(blogSlug ? { blogSlug } : {}),
    page: params.page.toString(),
    pageSize: params.pageSize.toString(),
  });

  const commentsResponse = commentsQuery.data as
    | GetAdminBlogCommentsResult
    | undefined;
  const comments = commentsResponse?.data ?? [];

  if (commentsQuery.isError) {
    return (
      <PageError title={loadingError} onRetry={() => commentsQuery.refetch()} />
    );
  }

  return (
    <div className="flex flex-1 flex-col gap-6 p-4">
      <div>
        <h2 className="text-lg font-semibold">{title}</h2>
        <p className="text-sm text-neutral">{description}</p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <FilterPills
          options={STATUS_FILTERS.map((value) => ({
            value,
            label: statusFilters[value],
          }))}
          selected={statusFilter}
          onSelect={(status) => setParams({ status, page: 1 })}
        />

        {blogSlug && (
          <Button
            label={clearPostFilter.value}
            variant="hoverable"
            color="text"
            size="sm"
            Icon={X}
            onClick={() => setParams({ blogSlug: '', page: 1 })}
          >
            {filteredByPost({ blogSlug })}
          </Button>
        )}
      </div>

      {comments.length === 0 && !commentsQuery.isFetching ? (
        <EmptyState Icon={MessageSquare} title={noComments} />
      ) : (
        <ul className="flex flex-col gap-3">
          {commentsQuery.isPending &&
            [1, 2, 3, 4].map((commentIndex) => (
              <li key={commentIndex}>
                <SkeletonPanel>
                  <Skeleton className="h-5 w-48" />
                  <SkeletonText lines={2} />
                </SkeletonPanel>
              </li>
            ))}
          {comments.map((comment) => (
            <li key={comment.id}>
              <BlogCommentCard
                comment={comment}
                onFilterByPost={(slug) =>
                  setParams({ blogSlug: slug, page: 1 })
                }
              />
            </li>
          ))}
        </ul>
      )}

      <ListPagination
        page={params.page}
        pageSize={params.pageSize}
        totalItems={commentsResponse?.total_items ?? 0}
        totalPages={commentsResponse?.total_pages ?? 1}
        onPageChange={(page) => setParam('page', page)}
        onPageSizeChange={(pageSize) => setParams({ pageSize, page: 1 })}
        className="pt-4"
      />
    </div>
  );
};
