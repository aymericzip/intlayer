import { useUser } from '@intlayer/design-system/api';
import { Avatar } from '@intlayer/design-system/avatar';
import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { DropDown } from '@intlayer/design-system/drop-down';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';

const DROPDOWN_IDENTIFIER = 'profile';

export const ProfileDropDown: FC = () => {
  const { isAuthenticated, user, logout } = useUser();
  const { logout: logoutContent } = useIntlayer('navbar');

  if (!isAuthenticated) return null;

  const userName = user?.name ?? user?.email ?? '';

  return (
    <DropDown identifier={DROPDOWN_IDENTIFIER}>
      <DropDown.Trigger
        identifier={DROPDOWN_IDENTIFIER}
        size="icon-sm"
        variant="outline"
        color="text"
        roundedSize="full"
        className="border-none p-0!"
      >
        <Avatar
          fullname={userName}
          isLoggedIn={isAuthenticated}
          src={user?.image ?? undefined}
        />
      </DropDown.Trigger>
      <DropDown.Panel
        identifier={DROPDOWN_IDENTIFIER}
        isFocusable
        isOverable
        align="end"
      >
        <Container
          className="min-w-25 border border-text/10 p-6"
          transparency="xs"
          roundedSize="2xl"
        >
          <div className="flex flex-col gap-5">
            {user?.name && (
              <span className="text-lg font-bold whitespace-nowrap">
                {user.name}
              </span>
            )}
            {user?.email && (
              <span className="text-base whitespace-nowrap">{user.email}</span>
            )}
            <Button
              variant="outline"
              color="text"
              onClick={logout}
              label={logoutContent.label.value}
            >
              {logoutContent.title}
            </Button>
          </div>
        </Container>
      </DropDown.Panel>
    </DropDown>
  );
};
