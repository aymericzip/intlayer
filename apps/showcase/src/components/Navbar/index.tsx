import { Star as StarIcon } from '@intlayer/design-system/icons';
import { LogoWithText } from '@intlayer/design-system/logo';
import {
  LogoMenu,
  logoMenuTriggerProps,
} from '@intlayer/design-system/logo-menu';
import { Navbar as UINavBar } from '@intlayer/design-system/navbar';
import { DiscordLogo } from '@intlayer/design-system/social-networks';
import { TechLogos } from '@intlayer/design-system/tech-logo';
import { useLocation, useRouter } from '@tanstack/react-router';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { Link } from '#components/Link/Link';
import { LocaleSwitcher } from '../LocaleSwitcher/LocaleSwitcher';
import { ProfileDropDown } from '../ProfileDropdown/ProfileDropdown';
import { SwitchThemeSwitcher } from '../SwitchThemeSwitcher';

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
    sections,
    github,
    login,
    logout: logoutContent,
    discord,
  } = useIntlayer('navbar');

  const isAuthenticated = false;
  const logout = async () => {};

  const location = useLocation();
  const pathWithoutLocale = getCleanChoice(location.pathname);
  const router = useRouter();

  const handleLogOut = () => {
    logout()
      .then(() => router.invalidate())
      .catch((err) => console.error(err));
  };

  const selectedChoice = pathWithoutLocale;

  return (
    <UINavBar
      logo={
        <LogoMenu>
          <Link
            {...logoMenuTriggerProps}
            to={logo.url.value}
            label={logo.label.value}
            isExternalLink={false}
            color="text"
          >
            <LogoWithText
              isAnimated
              className="max-h-6 w-auto flex-auto sm:max-h-6"
            />
          </Link>
        </LogoMenu>
      }
      selectedChoice={selectedChoice}
      mobileRollable={mobileRollable}
      desktopSections={Object.values(sections).map(
        ({ id, url, label, title }) => (
          <Link
            id={id?.value}
            key={id?.value}
            to={url.value}
            label={label.value}
            isExternalLink={false}
            aria-current={
              selectedChoice === getCleanChoice(url.value) ? 'page' : undefined
            }
            color="text"
            variant="invisible-link"
            className="flex px-4 py-0.5 text-sm text-nowrap"
          >
            {title}
          </Link>
        )
      )}
      mobileTopSections={Object.values(sections).map(
        ({ id, url, label, title }) => (
          <Link
            id={id?.value}
            key={id?.value}
            to={url.value}
            isExternalLink={false}
            isActive={selectedChoice === getCleanChoice(url.value)}
            label={label.value}
            color="text"
            variant="invisible-link"
            className="w-full p-3 text-center leading-10 text-nowrap transition hover:font-bold aria-selected:font-bold"
          >
            {title}
          </Link>
        )
      )}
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
            <button
              type="button"
              aria-label={logoutContent.label.value}
              onClick={handleLogOut}
              className="min-h-10 rounded-full border-[1.3px] border-text px-8 text-center text-lg font-medium text-text"
            >
              {logoutContent.title}
            </button>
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
          <SwitchThemeSwitcher />
          <ProfileDropDown />
        </div>
      }
      rightItemsDesktop={
        <>
          <LocaleSwitcher />
          <SwitchThemeSwitcher />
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

          <ProfileDropDown />
        </>
      }
    />
  );
};
