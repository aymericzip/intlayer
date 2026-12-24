import type {
  AssetAPI,
  AssetLocalizedFileAPI,
} from '@intlayer/backend-contract/asset';
import { CopyButton } from '@intlayer/design-system/copy-button';
import { Modal } from '@intlayer/design-system/modal';
import { PopoverHint } from '@intlayer/design-system/popover';
import { ScrollFade } from '@intlayer/design-system/scroll-fade';
import { cn } from '@intlayer/design-system/utils';
import type { Locale } from '@intlayer/types/allLocales';
import { getLocaleName } from 'intlayer';
import type { FC, ReactNode } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { formatAssetSize } from './assetFile';
import { AssetLocaleActions } from './AssetLocaleActions';
import { AssetThumbnail } from './AssetThumbnail';
import { getAssetLocaleUrl } from './assetUrl';
import { useAssetLocales } from './useAssetLocales';

type AssetFileRowProps = {
  name: ReactNode;
  details: ReactNode;
  thumbnail: ReactNode;
  children?: ReactNode;
};

const AssetFileRow: FC<AssetFileRowProps> = ({
  name,
  details,
  thumbnail,
  children,
}) => (
  <li className="flex items-center gap-3 py-3">
    <span className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-neutral-50 dark:bg-neutral-900">
      {thumbnail}
    </span>
    <span className="flex min-w-0 flex-1 flex-col">
      <span className="truncate text-sm font-medium">{name}</span>
      <span className="truncate text-xs text-neutral">{details}</span>
    </span>
    <span className="flex shrink-0 items-center gap-1">{children}</span>
  </li>
);

type AssetLocalesModalProps = {
  /** Asset to localize; the modal is closed without one. */
  asset: AssetAPI | null;
  onClose: () => void;
  /** Called with the asset once a localized image is set or removed. */
  onAssetChange: (asset: AssetAPI) => void;
};

/**
 * Sets the image an asset serves in each locale of the project, from the same
 * URL.
 */
export const AssetLocalesModal: FC<AssetLocalesModalProps> = ({
  asset,
  onClose,
  onAssetChange,
}) => {
  const { title, description, defaultImage, usesDefaultImage, noLocales } =
    useIntlayer('asset-locales-modal');
  const { copyUrlDetails } = useIntlayer('assets-dashboard-page');
  const { locale: interfaceLocale } = useLocale();
  const { getLocales } = useAssetLocales();

  const localizedFiles = asset?.localizedFiles ?? [];
  const locales = getLocales(localizedFiles);

  const renderLocaleRow = (locale: Locale) => {
    if (!asset) return null;

    const localizedFile: AssetLocalizedFileAPI | undefined =
      localizedFiles.find((file) => file.locale === locale);

    return (
      <AssetFileRow
        key={locale}
        name={getLocaleName(locale, interfaceLocale)}
        details={
          localizedFile ? (
            <bdi>
              {localizedFile.originalName} ·{' '}
              {formatAssetSize(localizedFile.size)}
            </bdi>
          ) : (
            usesDefaultImage
          )
        }
        thumbnail={
          <AssetThumbnail
            src={localizedFile?.publicUrl ?? getAssetLocaleUrl(asset.publicUrl)}
            mimeType={localizedFile?.mimeType ?? asset.mimeType}
            alt=""
            className={cn(!localizedFile && 'opacity-40')}
          />
        }
      >
        <AssetLocaleActions
          asset={asset}
          locale={locale}
          onAssetChange={onAssetChange}
        />
      </AssetFileRow>
    );
  };

  return (
    <Modal
      isOpen={asset !== null}
      onClose={onClose}
      title={title}
      description={description}
      size="md"
      padding="md"
    >
      {asset && (
        <>
          <ul className="border-b border-neutral/20">
            <AssetFileRow
              name={defaultImage}
              details={
                <bdi>
                  {asset.originalName} · {formatAssetSize(asset.size)}
                </bdi>
              }
              thumbnail={
                <AssetThumbnail
                  src={getAssetLocaleUrl(asset.publicUrl)}
                  mimeType={asset.mimeType}
                  alt=""
                />
              }
            >
              <PopoverHint hint={copyUrlDetails}>
                <CopyButton
                  content={asset.publicUrl}
                  size="icon-md"
                  title={undefined}
                />
              </PopoverHint>
            </AssetFileRow>
          </ul>
          {locales.length > 0 ? (
            // Scrolled on its own, so the default image stays in view.
            // As wide as the modal, whose padding it takes over.
            <ScrollFade className="-mx-6 max-h-[50dvh] px-6">
              <ul className="flex flex-col divide-y divide-neutral/20">
                {locales.map(renderLocaleRow)}
              </ul>
            </ScrollFade>
          ) : (
            <p className="pt-3 text-sm text-neutral">{noLocales}</p>
          )}
        </>
      )}
    </Modal>
  );
};
