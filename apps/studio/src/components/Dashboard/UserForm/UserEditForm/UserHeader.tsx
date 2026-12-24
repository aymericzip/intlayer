import type { UserAPI } from '@intlayer/backend-contract/user';
import { Avatar } from '@intlayer/design-system/avatar';
import { Badge } from '@intlayer/design-system/badge';
import { Container } from '@intlayer/design-system/container';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';

interface UserHeaderProps {
  user: UserAPI;
}

export const UserHeader: FC<UserHeaderProps> = ({ user }) => {
  const { statusLabels } = useIntlayer('user-edit-form');

  return (
    <Container
      roundedSize="3xl"
      padding="md"
      border
      borderColor="neutral"
      className="flex-row items-center gap-4"
    >
      <Avatar
        isLoggedIn={true}
        isLoading={false}
        className="size-16 shrink-0"
        fullname={user.name || user.email}
        src={user.image ?? undefined}
      />
      <div className="min-w-0 flex-1">
        <h2 className="truncate text-xl font-semibold text-text">
          {user.name || user.email}
        </h2>
        <p className="truncate text-neutral">{user.email}</p>
      </div>
      <Badge
        variant="outline"
        className="shrink-0 self-start"
        color={user.emailVerified ? 'text' : 'error'}
      >
        {user.emailVerified ? statusLabels.verified : statusLabels.pending}
      </Badge>
    </Container>
  );
};
