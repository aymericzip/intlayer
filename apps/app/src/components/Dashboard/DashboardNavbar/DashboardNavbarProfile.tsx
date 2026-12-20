import { useUser } from '@intlayer/design-system/api';
import { Avatar } from '@intlayer/design-system/avatar';
import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { DropDown } from '@intlayer/design-system/drop-down';
import { App_Dashboard_Profile_Path } from '@intlayer/design-system/routes';
import { ChevronDown, LogOut, User2 } from 'lucide-react';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { Link } from '#components/Link/Link';
import { AccountSwitcher } from '../DashboardSidebar/AccountSwitcher';

const PROFILE_MENU_IDENTIFIER = 'profile-navbar';

export const DashboardNavbarProfile: FC = () => {
  const { isAuthenticated, user, logout } = useUser();
  const { navigation, goToProfile } = useIntlayer('dashboard-sidebar');

  if (!isAuthenticated) return null;

  const userName = user?.name ?? user?.email ?? '';

  return (
    <DropDown identifier={PROFILE_MENU_IDENTIFIER} className="min-w-0 flex-1">
      <DropDown.Trigger
        identifier={PROFILE_MENU_IDENTIFIER}
        size="custom"
        variant="hoverable"
        color="text"
        textAlign="left"
        label={navigation.viewProfile.label.value}
        className="inline-flex min-h-10 w-full min-w-0 items-center gap-2 rounded-lg! px-1.5! py-1!"
      >
        <span className="flex min-w-0 flex-1 items-center gap-2">
          <Avatar
            fullname={userName}
            isLoggedIn={isAuthenticated}
            src={user?.image ?? undefined}
            size="sm"
          />
          <span className="min-w-0 flex-1 truncate text-sm font-medium text-text">
            {user?.email ?? userName}
          </span>
          <ChevronDown className="size-4 shrink-0 text-neutral" />
        </span>
      </DropDown.Trigger>
      <DropDown.Panel
        identifier={PROFILE_MENU_IDENTIFIER}
        isFocusable
        isOverable
        align="start"
      >
        <Container
          className="max-h-[calc(100dvh-6rem)] min-w-55 gap-1 overflow-y-auto border border-neutral/20"
          transparency="none"
          padding="sm"
          roundedSize="xl"
        >
          <AccountSwitcher />

          <hr className="my-1 border-neutral/10" />

          <Link
            to={App_Dashboard_Profile_Path}
            variant="hoverable"
            color="text"
            label={navigation.viewProfile.label.value}
            size="sm"
            className="flex w-full flex-row justify-center px-3 py-2"
          >
            <User2 size={14} />
            <span className="ms-2 w-full text-center text-xs text-text">
              {goToProfile}
            </span>
          </Link>

          <Button
            variant="hoverable"
            color="text"
            Icon={LogOut}
            onClick={logout}
            label={navigation.logout.label.value}
            size="sm"
            className="w-full"
          >
            {navigation.logout.text}
          </Button>
        </Container>
      </DropDown.Panel>
    </DropDown>
  );
};
