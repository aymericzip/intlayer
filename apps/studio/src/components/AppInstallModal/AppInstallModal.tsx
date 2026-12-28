import { Button } from '@intlayer/design-system/button';
import { Link } from '@intlayer/design-system/link';
import { Modal } from '@intlayer/design-system/modal';
import { useEffect, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useTracker } from 'react-intlayer/analytics';
import { MagneticLink } from '#components/Link/MagneticLink';

const DISMISSED_KEY = 'app-install-modal-dismissed';
const RELEASES_API =
  'https://api.github.com/repos/aymericzip/intlayer/releases/latest';
const RELEASES_PAGE = 'https://github.com/aymericzip/intlayer/releases/latest';

type OS = 'mac' | 'windows' | 'linux' | 'unknown';

const detectOS = (): OS => {
  const ua = navigator.userAgent;
  if (ua.includes('Mac')) return 'mac';
  if (ua.includes('Win')) return 'windows';
  if (ua.includes('Linux')) return 'linux';
  return 'unknown';
};

type ReleaseAsset = { name: string; browser_download_url: string };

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

export const AppInstallModal = () => {
  const {
    title,
    description,
    downloadMac,
    downloadWindows,
    downloadLinux,
    allReleases,
    notNow,
  } = useIntlayer('app-install-modal');
  const { track } = useTracker();

  const [isOpen, setIsOpen] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState(RELEASES_PAGE);
  const [os] = useState<OS>(detectOS);

  useEffect(() => {
    // Don't show inside Electron or if already dismissed
    if (window.electron) return;
    if (sessionStorage.getItem(DISMISSED_KEY)) return;

    fetch(RELEASES_API)
      .then((r) => r.json())
      .then((data) => {
        const assets: ReleaseAsset[] = data.assets ?? [];
        setDownloadUrl(findAsset(assets, os));
        setIsOpen(true);
      })
      .catch(() => {
        setDownloadUrl(RELEASES_PAGE);
        setIsOpen(true);
      });
  }, [os]);

  const handleDismiss = () => {
    sessionStorage.setItem(DISMISSED_KEY, '1');
    setIsOpen(false);
  };

  const downloadLabel =
    os === 'mac'
      ? downloadMac
      : os === 'windows'
        ? downloadWindows
        : downloadLinux;

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleDismiss}
      title={title}
      description={description}
      size="sm"
      padding="md"
    >
      <div className="flex flex-col gap-3">
        {os !== 'unknown' && (
          <MagneticLink
            to={downloadUrl}
            isExternalLink
            variant="button"
            color="text"
            className="w-full justify-center"
            label={downloadLabel.value}
            onClick={() => {
              track('desktop_app_downloaded');
              handleDismiss();
            }}
          >
            {downloadLabel}
          </MagneticLink>
        )}
        <Link
          href={RELEASES_PAGE}
          isExternalLink
          variant="button-outlined"
          color="text"
          className="w-full justify-center"
          label={allReleases.value}
          onClick={() => {
            track('desktop_releases_click');
            handleDismiss();
          }}
        >
          {allReleases}
        </Link>
        <Button
          variant="hoverable"
          className="w-full"
          onClick={handleDismiss}
          label={notNow.value}
        >
          {notNow}
        </Button>
      </div>
    </Modal>
  );
};
