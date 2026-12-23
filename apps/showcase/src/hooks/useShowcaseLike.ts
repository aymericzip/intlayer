import { useSession } from '@intlayer/design-system/api';
import { App_Auth_SignIn } from '@intlayer/design-system/routes';
import { useState } from 'react';
import { useToggleShowcaseVote } from '#/hooks/useShowcaseProjects';
import type { ShowcaseProject } from '#/utils/projectActions/types';

type VoteState = {
  upvotes: number;
  isUpVoted: boolean;
  downvotes: number;
  isDownVoted: boolean;
};

export const useShowcaseLike = (project: ShowcaseProject) => {
  const { session } = useSession();
  const { mutateAsync: toggleVote, isPending } = useToggleShowcaseVote();

  const [votes, setVotes] = useState<VoteState>({
    upvotes: project.upvotes,
    isUpVoted: project.isUpVoted,
    downvotes: project.downvotes,
    isDownVoted: project.isDownVoted,
  });

  const createHandler =
    (direction: 'up' | 'down') => async (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();

      if (session === null) {
        const redirectUrl = encodeURIComponent(window.location.href);
        window.location.href = `${App_Auth_SignIn}?redirect_url=${redirectUrl}`;
        return;
      }
      if (session === undefined || isPending) return;

      try {
        const result = await toggleVote({ projectId: project.id, direction });
        setVotes(result.data);
      } catch {
        // ignore
      }
    };

  const handleUpvote = createHandler('up');
  const handleDownvote = createHandler('down');

  const score = votes.upvotes - votes.downvotes;

  return {
    score,
    isUpvoted: votes.isUpVoted,
    isDownVoted: votes.isDownVoted,
    isPending,
    handleUpvote,
    handleDownvote,
  };
};
