import type { UserAPI } from '@intlayer/backend-contract/user';
import { useGetUsers } from '@intlayer/design-system/api';
import { AvatarStack } from '@intlayer/design-system/studio';
import type { FC } from 'react';

type MemberAvatarsProps = { membersIds: string[] };

/** Read-only avatars of the members of any project, selected or not. */
export const MemberAvatars: FC<MemberAvatarsProps> = ({ membersIds }) => {
  const { data: usersResponse } = useGetUsers(
    { ids: membersIds.map(String) },
    { enabled: membersIds.length > 0 }
  );

  const users: UserAPI[] = usersResponse?.data ?? [];

  return (
    <AvatarStack
      members={users.map((user) => ({ id: String(user.id), user }))}
    />
  );
};
