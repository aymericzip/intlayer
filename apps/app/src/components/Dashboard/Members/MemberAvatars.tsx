import type { GetUsersResult } from '@intlayer/backend-contract/user';
import { useGetUsers } from '@intlayer/design-system/api';
import { Avatar } from '@intlayer/design-system/avatar';
import type { FC } from 'react';

/** Avatars shown before the rest is summed up as `+3`. */
const MAX_DISPLAYED_AVATARS = 5;

type MemberAvatarsProps = { membersIds: string[] };

/** Overlapping avatars of the members of a project or an organization. */
export const MemberAvatars: FC<MemberAvatarsProps> = ({ membersIds }) => {
  const { data: usersData, isPending } = useGetUsers(
    { ids: membersIds.map(String) },
    { enabled: membersIds.length > 0 }
  );

  if (membersIds.length === 0) return null;

  const users = (usersData as GetUsersResult | undefined)?.data ?? [];
  const displayedUsers = users.slice(0, MAX_DISPLAYED_AVATARS);
  const remainingCount = users.length - displayedUsers.length;

  return (
    <div className="flex flex-row items-center gap-1">
      <div className="flex flex-row -space-x-2">
        {displayedUsers.map((user) => (
          <Avatar
            key={String(user.id)}
            src={user.image ?? undefined}
            fullname={user.name}
            size="sm"
            isLoading={isPending}
          />
        ))}
      </div>
      {remainingCount > 0 && (
        <span className="ms-1 text-xs text-neutral">+{remainingCount}</span>
      )}
    </div>
  );
};
