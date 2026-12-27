'use client';

import type {
  BlogCommentPublicAPI,
  GetBlogCommentsResult,
} from '@intlayer/backend-contract/blogComment';
import {
  useGetApprovedBlogComments,
  useToggleBlogCommentLike,
  useSubmitBlogComment,
} from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import {
  Form,
  FormButton,
  FormInput,
  FormTextArea,
  useForm,
} from '@intlayer/design-system/form';
import { Heart } from '@intlayer/design-system/icons';
import { Tag } from '@intlayer/design-system/tag';
import { cn } from '@intlayer/design-system/utils';
import { type FC, useMemo, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { z } from 'zod/mini';
import { buildCommentTree, type CommentTreeNode } from './buildCommentTree';
import { useBlogVisitorId } from './useBlogVisitorId';

/** Nesting levels that get an extra indent; deeper replies stay aligned. */
const MAX_INDENTED_DEPTH = 3;

const commentSchema = z.object({
  authorName: z.string().check(z.minLength(1), z.maxLength(100)),
  authorEmail: z.email().check(z.maxLength(254)),
  content: z.string().check(z.minLength(1), z.maxLength(5000)),
});

type CommentFormData = z.infer<typeof commentSchema>;

type CommentNode = CommentTreeNode<BlogCommentPublicAPI>;

/**
 * Where the last submission happened: `null` for a top-level comment, the
 * parent id for a reply, `undefined` when nothing was submitted yet.
 */
type SubmittedTarget = string | null | undefined;

const formatDate = (iso: string): string =>
  new Date(iso).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

type CommentFormProps = {
  blogSlug: string;
  /** Comment replied to; omitted for a top-level comment. */
  parentComment?: BlogCommentPublicAPI;
  onSuccess: () => void;
  onCancel: () => void;
};

const CommentForm: FC<CommentFormProps> = ({
  blogSlug,
  parentComment,
  onSuccess,
  onCancel,
}) => {
  const content = useIntlayer('blog-comment-section');
  const form = useForm(commentSchema);
  const { mutateAsync: submitComment } = useSubmitBlogComment();

  const handleSubmit = async (data: CommentFormData) => {
    await submitComment({ blogSlug, parentId: parentComment?.id, ...data });
    form.reset();
    onSuccess();
  };

  const submitLabel = parentComment
    ? content.submitReply
    : content.submitComment;

  return (
    <Container
      roundedSize="xl"
      padding="lg"
      border
      borderColor="neutral"
      transparency="sm"
    >
      <Form
        onSubmitSuccess={handleSubmit}
        toolName={parentComment ? 'replyToBlogComment' : 'submitBlogComment'}
        toolDescription={
          parentComment
            ? 'Post a public reply to a comment under this blog post. The user reviews the form before it is sent.'
            : 'Post a public comment under this blog post. The user reviews the form before it is sent.'
        }
        form={form}
      >
        {parentComment && (
          <p className="text-sm text-muted-foreground">
            {content.replyingTo({ authorName: parentComment.authorName })}
          </p>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <FormInput
            name="authorName"
            label={content.name.value}
            toolParamDescription="Display name of the commenter."
            placeholder={content.yourName.value}
            isRequired
          />
          <FormInput
            name="authorEmail"
            type="email"
            label={content.email.value}
            toolParamDescription="Email of the commenter (not published)."
            placeholder="your@email.com"
            isRequired
          />
        </div>

        <FormTextArea
          name="content"
          label={content.comment.value}
          toolParamDescription="The comment text."
          placeholder={content.shareYourThoughts.value}
          rows={4}
          isRequired
          className="resize-y"
        />

        <div className="flex items-center gap-3">
          <FormButton
            type="submit"
            variant="default"
            color="text"
            size="md"
            label={submitLabel.value}
          >
            {submitLabel}
          </FormButton>
          <FormButton
            type="button"
            variant="hoverable"
            color="neutral"
            size="md"
            label={content.cancel.value}
            onClick={onCancel}
          >
            {content.cancel}
          </FormButton>
        </div>

        <p className="text-xs text-muted-foreground">
          {content.commentsAreModeratedAndWill}
        </p>
      </Form>
    </Container>
  );
};

const SubmittedBanner: FC = () => {
  const content = useIntlayer('blog-comment-section');

  return (
    <Container
      roundedSize="xl"
      padding="sm"
      border
      borderColor="success"
      transparency="sm"
      className="text-sm text-success"
    >
      {content.yourCommentHasBeenSubmitted}
    </Container>
  );
};

type LikeButtonProps = {
  comment: BlogCommentPublicAPI;
  /** Anonymous id of this browser; the button is disabled until it is read. */
  visitorId: string | undefined;
};

/** Heart toggle with the like count of a comment. */
const LikeButton: FC<LikeButtonProps> = ({ comment, visitorId }) => {
  const content = useIntlayer('blog-comment-section');
  const { mutate: toggleLike, isPending } = useToggleBlogCommentLike();

  const label = comment.isLiked ? content.unlike : content.like;

  return (
    <Button
      variant="hoverable"
      color="text"
      size="sm"
      label={label.value}
      aria-pressed={Boolean(comment.isLiked)}
      disabled={!visitorId || isPending}
      onClick={() =>
        visitorId && toggleLike({ commentId: comment.id, visitorId })
      }
      className="gap-1.5"
    >
      <Heart
        aria-hidden
        className={cn(
          'size-4 transition-colors',
          comment.isLiked && 'fill-current text-error'
        )}
      />
      {comment.likeCount > 0 && (
        <span className="tabular-nums">{comment.likeCount}</span>
      )}
    </Button>
  );
};

type CommentThreadProps = {
  comment: CommentNode;
  depth: number;
  blogSlug: string;
  replyingToId: string | null;
  submittedTarget: SubmittedTarget;
  onReply: (commentId: string | null) => void;
  onReplySubmitted: (parentId: string) => void;
  visitorId: string | undefined;
};

/** A comment, its reply form and, recursively, its replies. */
const CommentThread: FC<CommentThreadProps> = ({
  comment,
  depth,
  blogSlug,
  replyingToId,
  submittedTarget,
  onReply,
  onReplySubmitted,
  visitorId,
}) => {
  const content = useIntlayer('blog-comment-section');
  const isReplying = replyingToId === comment.id;

  return (
    <li className="flex flex-col gap-3">
      <Container
        roundedSize="xl"
        padding="md"
        border
        borderColor={comment.isAdminReply ? 'text' : 'neutral'}
        transparency="sm"
        gap="sm"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-2 text-sm font-medium text-foreground">
            {comment.authorName}
            {comment.isAdminReply && (
              <Tag size="xs" roundedSize="full" color="text">
                {content.teamBadge}
              </Tag>
            )}
          </span>
          <time
            dateTime={comment.createdAt}
            className="text-xs text-muted-foreground"
          >
            {formatDate(comment.createdAt)}
          </time>
        </div>
        <p className="text-sm whitespace-pre-wrap text-foreground">
          {comment.content}
        </p>
        <div className="flex items-center gap-2">
          <LikeButton comment={comment} visitorId={visitorId} />
          {!isReplying && (
            <FormButton
              type="button"
              variant="hoverable"
              color="text"
              size="sm"
              label={content.reply.value}
              onClick={() => onReply(comment.id)}
            >
              {content.reply}
            </FormButton>
          )}
        </div>
      </Container>

      {submittedTarget === comment.id && <SubmittedBanner />}

      {isReplying && (
        <CommentForm
          blogSlug={blogSlug}
          parentComment={comment}
          onSuccess={() => onReplySubmitted(comment.id)}
          onCancel={() => onReply(null)}
        />
      )}

      {comment.replies.length > 0 && (
        <ul
          className={cn(
            'flex flex-col gap-3',
            depth < MAX_INDENTED_DEPTH && 'ms-4 border-s border-border ps-4'
          )}
        >
          {comment.replies.map((replyComment) => (
            <CommentThread
              key={replyComment.id}
              comment={replyComment}
              depth={depth + 1}
              blogSlug={blogSlug}
              replyingToId={replyingToId}
              submittedTarget={submittedTarget}
              onReply={onReply}
              onReplySubmitted={onReplySubmitted}
              visitorId={visitorId}
            />
          ))}
        </ul>
      )}
    </li>
  );
};

type BlogCommentSectionProps = {
  blogSlug: string;
};

/**
 * Blog comment section: threaded validated comments, a reply form on each
 * comment and a top-level form. New comments and replies stay hidden until
 * an admin validates them.
 */
export const BlogCommentSection: FC<BlogCommentSectionProps> = ({
  blogSlug,
}) => {
  const content = useIntlayer('blog-comment-section');

  const visitorId = useBlogVisitorId();
  // Wait for the visitor id so the list is fetched once, with `isLiked` set.
  const { data } = useGetApprovedBlogComments(blogSlug, visitorId, {
    enabled: Boolean(visitorId),
  });
  const comments = (data as GetBlogCommentsResult | undefined)?.data;

  const commentTree = useMemo(
    () => buildCommentTree(comments ?? []),
    [comments]
  );

  const [showForm, setShowForm] = useState(false);
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [submittedTarget, setSubmittedTarget] =
    useState<SubmittedTarget>(undefined);

  const handleReply = (commentId: string | null) => {
    setReplyingToId(commentId);
    setShowForm(false);
  };

  const handleReplySubmitted = (parentId: string) => {
    setReplyingToId(null);
    setSubmittedTarget(parentId);
  };

  const handleCommentSubmitted = () => {
    setShowForm(false);
    setSubmittedTarget(null);
  };

  return (
    <section className="mt-12 border-t border-border pt-10">
      <h3 className="mb-6 text-lg font-medium text-foreground">
        {content.comments}
      </h3>

      {commentTree.length === 0 ? (
        submittedTarget !== null && (
          <p className="mb-8 text-sm text-muted-foreground">
            {content.noCommentsYetBeThe}
          </p>
        )
      ) : (
        <ul className="mb-8 flex flex-col gap-4">
          {commentTree.map((comment) => (
            <CommentThread
              key={comment.id}
              comment={comment}
              depth={0}
              blogSlug={blogSlug}
              replyingToId={replyingToId}
              submittedTarget={submittedTarget}
              onReply={handleReply}
              onReplySubmitted={handleReplySubmitted}
              visitorId={visitorId}
            />
          ))}
        </ul>
      )}

      {submittedTarget === null && (
        <div className="mb-6">
          <SubmittedBanner />
        </div>
      )}

      {!showForm && submittedTarget !== null && (
        <FormButton
          type="button"
          variant="hoverable"
          color="text"
          size="sm"
          label={content.addAComment.value}
          onClick={() => {
            setShowForm(true);
            setReplyingToId(null);
          }}
        >
          {content.addAComment}
        </FormButton>
      )}

      {showForm && (
        <CommentForm
          blogSlug={blogSlug}
          onSuccess={handleCommentSubmitted}
          onCancel={() => setShowForm(false)}
        />
      )}
    </section>
  );
};
