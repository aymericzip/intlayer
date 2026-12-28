import { useUser } from '@intlayer/design-system/api';
import { Avatar } from '@intlayer/design-system/avatar';
import { Button } from '@intlayer/design-system/button';
import { Star as StarIcon } from '@intlayer/design-system/icons';
import {
  LogoMenu,
  logoMenuTriggerProps,
} from '@intlayer/design-system/logo-menu';
import { Navbar as UINavBar } from '@intlayer/design-system/navbar';
import { DiscordLogo } from '@intlayer/design-system/social-networks';
import { AppBrand } from '@intlayer/design-system/studio';
import { TechLogos } from '@intlayer/design-system/tech-logo';
import { useLocation, useSearch } from '@tanstack/react-router';
import { getPathWithoutLocale } from 'intlayer';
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

  const brand = <AppBrand name={isAuthPage ? appName.auth : appName.studio} />;

  return (
    <UINavBar
      logo={
        <LogoMenu>
          {externalAppUrl ? (
            // Plain anchor: `Link` opens external targets in a new tab
            <a
              {...logoMenuTriggerProps}
              href={externalAppUrl}
              aria-label={logo.label.value}
            >
              {brand}
            </a>
          ) : (
            <Link
              {...logoMenuTriggerProps}
              to={logo.url.value}
              label={logo.label.value}
              color="text"
              className="hover:no-underline"
            >
              {brand}
            </Link>
          )}
        </LogoMenu>
      }
      selectedChoice={selectedChoice}
      mobileRollable={mobileRollable}
      mobileBottomChildren={
        <div className="flex w-full flex-col gap-4">
          <Link
            label={github.label.value}
            to={github.url.value}
            signal="github_click"
            variant="button-outlined"
            color="text"
            size="lg"
            roundedSize="full"
            className="group/github"
          >
            <TechLogos.GITHUB width={20} />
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
              roundedSize="full"
              size="lg"
            >
              {logoutContent.title}
            </Button>
          ) : (
            <Link
              label={login.label.value}
              to={login.url.value}
              signal="login_click"
              variant="button"
              color="text"
              size="lg"
              roundedSize="full"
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
            signal="discord_click"
            target="_blank"
            color="text"
            variant="button-outlined"
            roundedSize="full"
            rel="noopener noreferrer nofollow"
            className="flex cursor-pointer items-center gap-2 rounded-full border-[1.3px] p-1.5"
          >
            <DiscordLogo width={20} className="aspect-square h-auto" />
          </Link>
          <Link
            label={github.label.value}
            to={github.url.value}
            signal="github_click"
            color="text"
            variant="button"
            roundedSize="full"
            className="group/github flex cursor-pointer items-center gap-1 p-0.5"
          >
            <TechLogos.GITHUB width={25} />
            <StarIcon
              width={18}
              className="me-1 group-hover/github:fill-text-opposite"
            />
          </Link>
          <div className="-m-1.5">
            <ProfileDropDown />
          </div>
        </>
      }
    />
  );
};
