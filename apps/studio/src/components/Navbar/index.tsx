import { useUser } from '@intlayer/design-system/api';
import { Avatar } from '@intlayer/design-system/avatar';
import { Button } from '@intlayer/design-system/button';
import { Logo } from '@intlayer/design-system/logo';
import { Navbar as UINavBar } from '@intlayer/design-system/navbar';
import { DiscordLogo } from '@intlayer/design-system/social-networks';
import { TechLogos } from '@intlayer/design-system/tech-logo';
import { useLocation, useSearch } from '@tanstack/react-router';
import { getPathWithoutLocale } from 'intlayer';
import { StarIcon } from 'lucide-react';
import type { FC } from 'react';
import { lazy, Suspense } from 'react';
import { useIntlayer } from 'react-intlayer';
import { Link } from '#components/Link/Link';
import { LocaleSwitcher } from '#components/LocaleSwitcher/LocaleSwitcher';
import { ProfileDropDown } from '#components/ProfileDropdown/ProfileDropdown';
import { getExternalAppUrl } from '#utils/getExternalAppUrl';

const SwitchThemeSwitcher = lazy(() =>
  import('#components/ThemeSwitcherDropDown/SwitchThemeSwitcher').then(
    (mod) => ({ default: mod.SwitchThemeSwitcher })
  )
);

const getCleanChoice = (path?: string): string => {
  if (!path) return '';
  let pathname = path;
  try {
    pathname = new URL(path).pathname;
  } catch {
    // already a relative path, use as-is
  }
  const components = pathname.split('/');
  return components.slice(0, 2).join('/');
};

type NavbarProps = {
  mobileRollable?: boolean;
};

export const Navbar: FC<NavbarProps> = ({ mobileRollable = true }) => {
  const {
    logo,
    appName,
    github,
    login,
    logout: logoutContent,
    discord,
  } = useIntlayer('navbar');
  const { isAuthenticated, logout, user } = useUser();
  const { pathname: pathWithoutLocale } = useLocation();

  const handleLogOut = () => {
    logout()
      .then(() => window.location.reload())
      .catch((err) => console.error(err));
  };

  const selectedChoice = getCleanChoice(pathWithoutLocale);

  const search = useSearch({ strict: false }) as { redirect_url?: unknown };
  // The server has no `window`: the configured Studio URL gives the same origin
  const externalAppUrl = getExternalAppUrl(
    search.redirect_url,
    typeof window === 'undefined'
      ? (import.meta.env.VITE_STUDIO_URL ?? '')
      : window.location.origin
  );

  const isAuthPage =
    getPathWithoutLocale(pathWithoutLocale).startsWith('/auth/');

  const brand = (
    <span className="flex items-center gap-2">
      <Logo className="size-6 shrink-0" />
      <span className="truncate text-base font-semibold text-text">
        {isAuthPage ? appName.auth : appName.studio}
      </span>
    </span>
  );

  return (
    <UINavBar
      logo={
        externalAppUrl ? (
          // Plain anchor: `Link` opens external targets in a new tab
          <a href={externalAppUrl} aria-label={logo.label.value}>
            {brand}
          </a>
        ) : (
          <Link to={logo.url.value} label={logo.label.value} color="text">
            {brand}
          </Link>
        )
      }
      selectedChoice={selectedChoice}
      mobileRollable={mobileRollable}
      mobileBottomChildren={
        <div className="flex w-full flex-col gap-4">
          <Link
            label={github.label.value}
            to={github.url.value}
            variant="button-outlined"
            color="text"
            className="group/github rounded-2xl! leading-6"
          >
            <TechLogos.GITHUB width={25} />
            GitHub
            <StarIcon
              width={18}
              className="me-1 group-hover/github:fill-text"
            />
          </Link>

          {isAuthenticated ? (
            <Button
              variant="outline"
              color="text"
              label={logoutContent.label.value}
              onClick={handleLogOut}
              className="rounded-2xl! text-center leading-6 font-medium"
              size="md"
            >
              {logoutContent.title}
            </Button>
          ) : (
            <Link
              label={login.label.value}
              to={login.url.value}
              variant="button"
              color="text"
            >
              {login.title}
            </Link>
          )}
        </div>
      }
      rightItemsMobile={
        <div className="flex items-center gap-2">
          <LocaleSwitcher />
          <Suspense>
            <SwitchThemeSwitcher />
          </Suspense>
          {isAuthenticated && (
            <Avatar
              isLoggedIn={isAuthenticated}
              fullname={user?.name}
              src={user?.image ?? undefined}
            />
          )}
        </div>
      }
      rightItemsDesktop={
        <>
          <LocaleSwitcher />
          <Suspense>
            <SwitchThemeSwitcher />
          </Suspense>
          <Link
            label={discord.label.value}
            to={discord.url.value}
            target="_blank"
            color="text"
            variant="button-outlined"
            roundedSize="full"
            rel="noopener noreferrer nofollow"
            className="flex size-8 cursor-pointer items-center justify-center rounded-full border-[1.3px] border-text/20 p-0 hover:border-text/40"
          >
            <DiscordLogo width={20} className="aspect-square h-auto" />
          </Link>
          <Link
            label={github.label.value}
            to={github.url.value}
            color="text"
            variant="button-outlined"
            roundedSize="full"
            className="group/github flex h-8 cursor-pointer items-center gap-1 rounded-full border-[1.3px] border-text/20 px-1.5 py-0 hover:border-text/40"
          >
            <TechLogos.GITHUB width={25} />
            <StarIcon width={18} className="group-hover/github:fill-text" />
          </Link>
          <div className="-m-1.5">
            <ProfileDropDown />
          </div>
        </>
      }
    />
  );
};
