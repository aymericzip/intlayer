import type { UserAPI } from '@intlayer/backend-contract/user';
import { Avatar } from '@intlayer/design-system/avatar';
import type { FC } from 'react';

/** Avatars shown before the rest is summed up as `+3`. */
export const MAX_DISPLAYED_AVATARS = 6;

type AvatarStackProps = {
  /** `user` is undefined while users load. */
  members: { id: string; user?: UserAPI }[];
  /** Makes each avatar a button. */
  onSelect?: (memberId: string) => void;
  /** Makes the `+3` a button. */
  onShowAll?: () => void;
  showAllLabel?: string;
};

/** Overlapping avatars, summed up as `+3` past the first ones. */
export const AvatarStack: FC<AvatarStackProps> = ({
  members,
  onSelect,
  onShowAll,
  showAllLabel,
}) => {
  if (members.length === 0) return null;

  const displayedMembers = members.slice(0, MAX_DISPLAYED_AVATARS);
  const remainingCount = members.length - displayedMembers.length;

  return (
    <div className="flex flex-row items-center gap-1">
      <div className="flex flex-row -space-x-2">
        {displayedMembers.map(({ id, user }) => {
          const name = user?.name || user?.email;

          return (
            <Avatar
              key={id}
              src={user?.image ?? undefined}
              fullname={name}
              size="sm"
              isLoading={!user}
              {...(onSelect &&
                user && {
                  onClick: () => onSelect(id),
                  'aria-label': name,
                  'aria-describedby': undefined,
                  'aria-haspopup': 'dialog',
                  title: name,
                  className: 'relative hover:z-10 focus-visible:z-10',
                })}
            />
          );
        })}
      </div>
      {remainingCount > 0 &&
        (onShowAll ? (
          <button
            type="button"
            aria-label={showAllLabel}
            title={showAllLabel}
            onClick={onShowAll}
            className="ms-1 cursor-pointer rounded-sm text-xs text-neutral hover:text-text focus-visible:ring-2 focus-visible:ring-text/40 focus-visible:outline-none"
          >
            <bdi dir="ltr">+{remainingCount}</bdi>
          </button>
        ) : (
          <bdi dir="ltr" className="ms-1 text-xs text-neutral">
            +{remainingCount}
          </bdi>
        ))}
    </div>
  );
};
