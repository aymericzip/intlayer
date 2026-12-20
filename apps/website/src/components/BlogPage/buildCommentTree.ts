/** Minimal comment shape needed to thread comments. */
export type ThreadableComment = {
  id: string;
  parentId: string | null;
};

/** A comment with its direct replies, recursively. */
export type CommentTreeNode<Comment extends ThreadableComment> = Comment & {
  replies: CommentTreeNode<Comment>[];
};

/**
 * Threads a flat comment list into a reply tree, keeping the input order at
 * every level. A reply whose parent is missing from the list (hidden or
 * deleted) is dropped together with its own replies, so hiding a comment
 * hides its whole thread.
 *
 * @param comments - Flat list, e.g. the validated comments of a post.
 * @returns The top-level comments, each with its nested replies.
 */
export const buildCommentTree = <Comment extends ThreadableComment>(
  comments: Comment[]
): CommentTreeNode<Comment>[] => {
  const nodesById = new Map<string, CommentTreeNode<Comment>>(
    comments.map((comment) => [comment.id, { ...comment, replies: [] }])
  );
  const roots: CommentTreeNode<Comment>[] = [];

  for (const comment of comments) {
    const node = nodesById.get(comment.id);

    if (!node) continue;

    if (comment.parentId === null) {
      roots.push(node);
      continue;
    }

    nodesById.get(comment.parentId)?.replies.push(node);
  }

  return roots;
};
