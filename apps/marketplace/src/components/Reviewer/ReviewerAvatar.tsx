import { cn } from '@intlayer/design-system/utils';
import type { FC } from 'react';
import type { ReviewerProfileAPI } from '#/types/reviewer';

type ReviewerAvatarProps = {
  reviewer: Pick<ReviewerProfileAPI, 'name' | 'avatar'>;
  className?: string;
};

/** Picture of a reviewer, or the first letter of the name. Decorative. */
export const ReviewerAvatar: FC<ReviewerAvatarProps> = ({
  reviewer: { name, avatar },
  className,
}) => (
  <span
    aria-hidden
    className={cn(
      'flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-text/10 font-medium text-text',
      className
    )}
  >
    {avatar ? (
      <img src={avatar} alt="" className="size-full object-cover" />
    ) : (
      (name?.[0]?.toUpperCase() ?? '?')
    )}
  </span>
);
