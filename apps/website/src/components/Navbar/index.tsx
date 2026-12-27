import { getPathWithoutLocale } from '@intlayer/core/localization';
import { useUser } from '@intlayer/design-system/api';
import { Avatar } from '@intlayer/design-system/avatar';
import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { DropDown } from '@intlayer/design-system/drop-down';
import { useDevice, usePersistedStore } from '@intlayer/design-system/hooks';
import {
  Image,
  Star as StarIcon,
  VectorSquare,
} from '@intlayer/design-system/icons';
import { LogoWithText } from '@intlayer/design-system/logo';
import { Navbar as UINavBar } from '@intlayer/design-system/navbar';
import {
  App_Auth_Demo_Path,
  Studio_Origin,
} from '@intlayer/design-system/routes';
import { DiscordLogo } from '@intlayer/design-system/social-networks';
import { TechLogos } from '@intlayer/design-system/tech-logo';
import { playSound } from '@intlayer/design-system/utils';
import { useLocation, useRouter } from '@tanstack/react-router';
import type { FC, MouseEvent } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { Link } from '~/components/Link/Link';
import { LocaleSwitcher } from '~/components/LocaleSwitcher/LocaleSwitcher';
import { SwitchThemeSwitcher } from '~/components/ThemeSwitcherDropDown/SwitchThemeSwitcher';
import { GithubStarCount } from './GithubStarCount';

const getCleanChoice = (path?: string): string => {
  if (!path) return '';
  if (path.startsWith('http')) {
    return path;
  }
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
  const { isAuthenticated, logout, user } = useUser();
  const { availableLocales } = useLocale();
  const { pathname } = useLocation();
  const pathWithoutLocale = getPathWithoutLocale(pathname, availableLocales);
  const { isMobile } = useDevice();
  const router = useRouter();
  // Preserve the first-visit demo preference across the Studio rename.
  const [hasVisitedStudio, setHasVisitedStudio] = usePersistedStore<boolean>(
    'hasVisitedApp',
    false
  );

  const handleStudioLinkClick = (e: MouseEvent) => {
    if (!hasVisitedStudio) {
      setHasVisitedStudio(true);
      if (!isAuthenticated) {
        e.preventDefault();
        window.location.href = `${Studio_Origin}${App_Auth_Demo_Path}`;
      }
    }
  };

  const handleLogOut = () => {
    logout()
      .then(() => router.invalidate())
      .catch((err) => console.error(err));
  };

  const selectedChoice = getCleanChoice(pathWithoutLocale);

  const downloadFile = async (url: string, filename: string) => {
    const response = await fetch(url);
    const blob = await response.blob();
    const blobUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = blobUrl;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(blobUrl);
  };

  const copySvg = async () => {
    const response = await fetch('/logo.svg');
    const text = await response.text();
    await navigator.clipboard.writeText(text);
    playSound('copy');
  };

  const copyImage = async () => {
    const response = await fetch('/android-chrome-512x512.png');
    const blob = await response.blob();
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
    playSound('copy');
  };

  return (
    <UINavBar
      logo={
        <DropDown identifier="navbar-logo" className="flex items-center">
          <Link
            to={logo.url.value}
            label={logo.label.value}
            color="neutral"
            id="dropdown-trigger-navbar-logo"
            aria-haspopup="true"
            aria-controls="dropdown-panel-navbar-logo"
          >
            <LogoWithText className="max-h-5 w-auto flex-auto text-foreground lg:max-h-6" />
          </Link>

          {!isMobile && (
            <DropDown.Panel
              align="start"
              identifier="navbar-logo"
              isOverable
              isFocusable={false}
              smootherClassName="delay-0 group-hover/dropdown:delay-600"
            >
              <Container
                background="with"
                transparency="md"
                roundedSize="2xl"
                padding="sm"
                className="gap-3 border border-text/5"
              >
                <Button
                  variant="hoverable"
                  color="neutral"
                  size="md"
                  label={logo.downloadSvg.label.value}
                  Icon={VectorSquare}
                  onClick={(e: MouseEvent) => {
                    e.preventDefault();
                    e.stopPropagation();
                    downloadFile('/logo.svg', 'intlayer-logo.svg');
                  }}
                >
                  <span className="ms-2 flex w-full text-foreground">
                    {logo.downloadSvg.label}
                  </span>
                </Button>
                <Button
                  variant="hoverable"
                  color="neutral"
                  size="md"
                  label={logo.downloadPng.label.value}
                  Icon={Image}
                  onClick={(e: MouseEvent) => {
                    e.preventDefault();
                    e.stopPropagation();
                    downloadFile(
                      '/android-chrome-512x512.png',
                      'intlayer-logo.png'
                    );
                  }}
                >
                  <span className="ms-2 flex w-full text-foreground">
                    {logo.downloadPng.label}
                  </span>
                </Button>
                <Button
                  variant="hoverable"
                  size="md"
                  color="neutral"
                  label={logo.copyAsSvg.label.value}
                  Icon={VectorSquare}
                  onClick={(e: MouseEvent) => {
                    e.preventDefault();
                    e.stopPropagation();
                    copySvg();
                  }}
                >
                  <span className="ms-2 flex w-full text-foreground">
                    {logo.copyAsSvg.label}
                  </span>
                </Button>
                <Button
                  variant="hoverable"
                  size="md"
                  color="neutral"
                  label={logo.copyAsImage.label.value}
                  Icon={Image}
                  onClick={(e: MouseEvent) => {
                    e.preventDefault();
                    e.stopPropagation();
                    copyImage();
                  }}
                >
                  <span className="ms-2 flex w-full text-foreground">
                    {logo.copyAsImage.label}
                  </span>
                </Button>
              </Container>
            </DropDown.Panel>
          )}
        </DropDown>
      }
      selectedChoice={selectedChoice}
      mobileRollable={mobileRollable}
      desktopSections={Object.values(sections).map(
        ({ id, url, label, title }) => (
          <Link
            id={id?.value}
            key={getCleanChoice(url.value)}
            to={url.value}
            label={label.value}
            isExternalLink={false}
            isActive={selectedChoice === getCleanChoice(url.value)}
            color="text"
            variant="invisible-link"
            className="flex px-4 py-0.5 text-sm text-nowrap aria-[current]:bg-current/0"
            signal={id?.value === 'studio' ? 'studio_open_click' : undefined}
            onClick={id?.value === 'studio' ? handleStudioLinkClick : undefined}
          >
            {title}
          </Link>
        )
      )}
      mobileTopSections={Object.values(sections).map(
        ({ id, url, label, title }) => (
          <Link
            id={id?.value}
            key={getCleanChoice(url.value)}
            to={url.value}
            isExternalLink={false}
            isActive={selectedChoice === getCleanChoice(url.value)}
            label={label.value}
            color="text"
            variant="invisible-link"
            className="flex w-full items-center rounded-none border-b border-neutral/40 py-4 text-start text-2xl font-medium text-nowrap"
            signal={id?.value === 'studio' ? 'studio_open_click' : undefined}
            onClick={id?.value === 'studio' ? handleStudioLinkClick : undefined}
          >
            {title}
          </Link>
        )
      )}
      mobileBottomChildren={
        <div className="flex w-full flex-col gap-4">
          <div className="flex h-10 items-center justify-between gap-4">
            <Link
              label={discord.label.value}
              to={discord.url.value}
              signal="discord_click"
              target="_blank"
              color="text"
              rel="noopener noreferrer nofollow"
              className="flex items-center gap-2.5 text-base"
            >
              <DiscordLogo width={20} className="aspect-square h-auto" />
              Discord
            </Link>
            <SwitchThemeSwitcher />
          </div>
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
            <GithubStarCount />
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
            <GithubStarCount />
            <StarIcon
              width={18}
              className="me-1 group-hover/github:fill-text-opposite"
            />
          </Link>
        </>
      }
    />
  );
};
