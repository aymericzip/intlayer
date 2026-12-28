import { Button } from '@intlayer/design-system/button';
import { useClientValue } from '@intlayer/design-system/hooks';
import { BookText, Container, Download } from '@intlayer/design-system/icons';
import { Logo } from '@intlayer/design-system/logo';
import { PopoverStatic } from '@intlayer/design-system/popover';
import {
  External_DockerHub_SelfHost,
  Website_Doc_SelfHosting,
} from '@intlayer/design-system/routes';
import { useEffect, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useTracker } from 'react-intlayer/analytics';

const RELEASES_API =
  'https://api.github.com/repos/aymericzip/intlayer/releases/latest';
const RELEASES_PAGE = 'https://github.com/aymericzip/intlayer/releases';

type OS = 'mac' | 'windows' | 'linux' | 'unknown';
type ReleaseAsset = { name: string; browser_download_url: string };

const detectOS = (): OS => {
  const ua = navigator.userAgent;
  if (ua.includes('Mac')) return 'mac';
  if (ua.includes('Win')) return 'windows';
  if (ua.includes('Linux')) return 'linux';
  return 'unknown';
};

const findAsset = (assets: ReleaseAsset[], os: OS): string => {
  if (os === 'mac') {
    const arm = assets.find((a) => a.name.endsWith('-arm64.dmg'));
    const x64 = assets.find(
      (a) => a.name.endsWith('.dmg') && !a.name.includes('arm64')
    );
    return (
      arm?.browser_download_url ?? x64?.browser_download_url ?? RELEASES_PAGE
    );
  }
  if (os === 'windows') {
    const exe = assets.find((a) => a.name.endsWith('-setup.exe'));
    return exe?.browser_download_url ?? RELEASES_PAGE;
  }
  if (os === 'linux') {
    const appimage = assets.find((a) => a.name.endsWith('.AppImage'));
    return appimage?.browser_download_url ?? RELEASES_PAGE;
  }
  return RELEASES_PAGE;
};

export const AppDownloadButton = () => {
  const {
    title,
    description,
    downloadMac,
    downloadWindows,
    downloadLinux,
    allReleases,
    selfHost,
    selfHostingGuide,
    dockerHubImage,
  } = useIntlayer('app-install-modal');
  const { track } = useTracker();

  const [os] = useState<OS>(detectOS);
  const [downloadUrl, setDownloadUrl] = useState(RELEASES_PAGE);
  const isVisible = useClientValue(() => !window.electron, false);

  useEffect(() => {
    if (window.electron) return;

    fetch(RELEASES_API)
      .then((r) => r.json())
      .then((data) => {
        const assets: ReleaseAsset[] = data.assets ?? [];
        setDownloadUrl(findAsset(assets, os));
      })
      .catch(() => setDownloadUrl(RELEASES_PAGE));
  }, [os]);

  if (!isVisible) return null;

  const downloadLabel =
    os === 'mac'
      ? downloadMac
      : os === 'windows'
        ? downloadWindows
        : downloadLinux;

  return (
    <PopoverStatic identifier="app-download">
      <Button
        Icon={Download}
        variant="hoverable"
        size="icon-lg"
        label={String(allReleases)}
      />

      <PopoverStatic.Detail
        identifier="app-download"
        yAlign="above"
        xAlign="start"
        isFocusable
        roundedSize="2xl"
        className="w-80 p-3"
      >
        <div className="flex flex-col gap-6">
          <div className="flex items-center gap-2">
            <Logo className="size-12 p-2" />
            <div className="flex flex-col gap-2">
              <p className="text-sm font-semibold">{title}</p>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                {description}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <a
              href={RELEASES_PAGE}
              target="_blank"
              rel="noreferrer"
              onClick={() => track('desktop_releases_click')}
            >
              <Button
                variant="outline"
                size="sm"
                roundedSize="sm"
                color="text"
                className="w-full"
                label={String(allReleases)}
              >
                {allReleases}
              </Button>
            </a>
            {os !== 'unknown' && (
              <a
                href={downloadUrl}
                target="_blank"
                rel="noreferrer"
                onClick={() => track('desktop_app_downloaded')}
              >
                <Button
                  size="sm"
                  roundedSize="sm"
                  className="w-full"
                  color="text"
                  label={String(downloadLabel)}
                >
                  {downloadLabel}
                </Button>
              </a>
            )}
          </div>

          <div className="flex flex-col gap-1.5 border-t border-neutral-200 pt-4 dark:border-neutral-800">
            <p className="flex items-center gap-1.5 text-sm font-semibold">
              <Container className="size-4" />
              {selfHost}
            </p>
            <a
              href={Website_Doc_SelfHosting}
              target="_blank"
              rel="noreferrer"
              onClick={() => track('self_hosting_click')}
            >
              <Button
                Icon={BookText}
                variant="outline"
                size="sm"
                color="text"
                className="w-full"
                label={String(selfHostingGuide)}
              >
                {selfHostingGuide}
              </Button>
            </a>
            <a
              href={External_DockerHub_SelfHost}
              onClick={() => track('self_hosting_click')}
              target="_blank"
              rel="noreferrer"
            >
              <Button
                Icon={Container}
                variant="outline"
                size="sm"
                color="text"
                className="w-full"
                label={String(dockerHubImage)}
              >
                {dockerHubImage}
              </Button>
            </a>
          </div>
        </div>
      </PopoverStatic.Detail>
    </PopoverStatic>
  );
};
