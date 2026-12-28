import { useUser } from '@intlayer/design-system/api';
import { Avatar } from '@intlayer/design-system/avatar';
import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { DropDown } from '@intlayer/design-system/drop-down';
import {
  ChevronDown,
  LogOut,
  User as User2,
} from '@intlayer/design-system/icons';
import { App_Dashboard_Profile_Path } from '@intlayer/design-system/routes';
import { cn } from '@intlayer/design-system/utils';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { Link } from '#components/Link/Link';
import { AccountSwitcher } from '../DashboardSidebar/AccountSwitcher';

const PROFILE_MENU_IDENTIFIER = 'profile-navbar';

type DashboardNavbarProfileProps = {
  /** Render only the avatar, for the collapsed sidebar. */
  isCollapsed?: boolean;
};

/** Signed-in user, opening the account menu. */
export const DashboardNavbarProfile: FC<DashboardNavbarProfileProps> = ({
  isCollapsed = false,
}) => {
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
        className={cn(
          'inline-flex min-h-10 w-full min-w-0 items-center gap-2 rounded-lg! py-1! group-focus-within/dropdown:bg-text/5 group-focus-within/dropdown:ring-2 group-focus-within/dropdown:ring-text/10',
          isCollapsed ? 'justify-center! gap-0! px-0!' : 'px-1.5!'
        )}
      >
        <span
          className={cn(
            'flex min-w-0 flex-1 items-center gap-2',
            isCollapsed && 'justify-center'
          )}
        >
          <Avatar
            fullname={userName}
            isLoggedIn={isAuthenticated}
            src={user?.image ?? undefined}
            size="sm"
            className="shrink-0"
          />
          {!isCollapsed && (
            <>
              <span className="min-w-0 flex-1 truncate text-sm font-medium text-text">
                {user?.email ?? userName}
              </span>
              <ChevronDown className="size-4 shrink-0 text-neutral transition-transform duration-200 group-focus-within/dropdown:rotate-180" />
            </>
          )}
        </span>
      </DropDown.Trigger>
      <DropDown.Panel
        identifier={PROFILE_MENU_IDENTIFIER}
        isFocusable
        isOverable
        align="start"
        yAlign="above"
      >
        <Container
          className="max-h-[calc(100dvh-6rem)] w-72 max-w-[calc(100vw-1rem)] border border-neutral/15 shadow-lg"
          isScrollable
          scrollClassName="p-1.5"
          transparency="none"
          padding="none"
          roundedSize="xl"
        >
          <AccountSwitcher />

          {/* First child when the account switcher renders nothing */}
          <hr className="my-1.5 border-neutral/10 first:hidden" />

          <Link
            to={App_Dashboard_Profile_Path}
            variant="invisible-link"
            color="text"
            size="sm"
            roundedSize="sm"
            label={navigation.viewProfile.label.value}
            className="flex w-full items-center gap-3 px-2 py-2 text-start transition-colors hover:bg-text/5 focus-visible:bg-text/5 focus-visible:outline-none"
          >
            <User2
              size={14}
              className="shrink-0 text-neutral"
              aria-hidden="true"
            />
            <span className="truncate text-sm font-medium text-text">
              {goToProfile}
            </span>
          </Link>

          <Button
            label={navigation.logout.label.value}
            onClick={logout}
            variant="hoverable"
            color="custom"
            size="custom"
            roundedSize="sm"
            textAlign="left"
            isFullWidth
            className="group p-2 text-text hover:text-error focus-visible:bg-error/10 focus-visible:text-error"
          >
            <span className="flex items-center gap-3">
              <LogOut
                size={14}
                className="shrink-0 text-neutral transition-colors group-hover:text-error group-focus-visible:text-error"
                aria-hidden="true"
              />
              <span className="truncate text-sm font-medium">
                {navigation.logout.text}
              </span>
            </span>
          </Button>
        </Container>
      </DropDown.Panel>
    </DropDown>
  );
};
