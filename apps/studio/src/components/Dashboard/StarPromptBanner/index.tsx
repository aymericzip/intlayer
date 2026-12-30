import {
  useAnswerStarPrompt,
  useGetStarPrompt,
  useSession,
} from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { Star, X } from '@intlayer/design-system/icons';
import { External_Github } from '@intlayer/design-system/routes';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { Link } from '#components/Link/Link';

/**
 * Strip asking for a GitHub star after the first pushed dictionary. The backend
 * decides who sees it, remembers the answer and checks the star on GitHub.
 */
export const StarPromptBanner: FC = () => {
  const { session } = useSession();
  const { data: starPrompt } = useGetStarPrompt(
    session?.isDemo ? { enabled: false } : undefined
  );
  const { mutate: answerStarPrompt, isPending } = useAnswerStarPrompt();
  const { message, star, dismiss } = useIntlayer('star-prompt-banner');

  if (session?.isDemo || !starPrompt?.isVisible || isPending) {
    return null;
  }

  return (
    <div className="flex w-full shrink-0 items-center gap-3 border-b border-neutral/30! bg-neutral/10 px-4 py-3 text-sm">
      <Star className="size-4 shrink-0 max-sm:hidden" aria-hidden />
      <div className="flex min-w-0 flex-1 items-center gap-3 max-sm:flex-col max-sm:items-start">
        <p className="min-w-0 flex-1 text-text/80">{message}</p>
        <Link
          to={External_Github}
          signal="github_star_click"
          color="text"
          variant="button"
          size="sm"
          className="shrink-0"
          isExternalLink
          label={star.label.value}
          onClick={() => answerStarPrompt({ answer: 'clicked' })}
        >
          {star.text}
        </Link>
      </div>
      <Button
        type="button"
        label={dismiss.value}
        onClick={() => answerStarPrompt({ answer: 'dismissed' })}
        Icon={X}
        variant="hoverable"
        size="icon-md"
        className="shrink-0"
      />
    </div>
  );
};
