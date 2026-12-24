import type {
  AssetAPI,
  AssetLocalizedFileAPI,
} from '@intlayer/backend-contract/asset';
import {
  useDeleteAssetLocalizedFile,
  useUploadAssetLocalizedFile,
} from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { ConfirmModal } from '@intlayer/design-system/confirm-modal';
import { CopyButton } from '@intlayer/design-system/copy-button';
import { Modal } from '@intlayer/design-system/modal';
import { PopoverHint } from '@intlayer/design-system/popover';
import { cn } from '@intlayer/design-system/utils';
import type { Locale } from '@intlayer/types/allLocales';
import { getLocaleName } from 'intlayer';
import { Trash2, Upload } from 'lucide-react';
import {
  type ChangeEvent,
  type FC,
  type ReactNode,
  useRef,
  useState,
} from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { ACCEPTED_ASSET_TYPES, formatAssetSize } from './assetFile';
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
  const {
    title,
    description,
    defaultImage,
    usesDefaultImage,
    addImage,
    replaceImage,
    removeImage,
    removeConfirmDescription,
    copyLocaleUrl,
    noLocales,
  } = useIntlayer('asset-locales-modal');
  const { copyUrlDetails } = useIntlayer('assets-dashboard-page');
  const { locale: interfaceLocale } = useLocale();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadLocaleRef = useRef<Locale | null>(null);
  const [localeToRemove, setLocaleToRemove] = useState<Locale | null>(null);
  const { getLocales, canEditLocale } = useAssetLocales();
  const uploadMutation = useUploadAssetLocalizedFile();
  const deleteMutation = useDeleteAssetLocalizedFile();

  const localizedFiles = asset?.localizedFiles ?? [];
  const locales = getLocales(localizedFiles);
  const isPending = uploadMutation.isPending || deleteMutation.isPending;

  const handleUploadRequest = (locale: Locale) => {
    uploadLocaleRef.current = locale;
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    const locale = uploadLocaleRef.current;
    event.target.value = '';

    if (!file || !locale || !asset) return;

    uploadMutation.mutate(
      { assetId: asset.id, locale, file },
      { onSuccess: ({ data }) => data && onAssetChange(data) }
    );
  };

  const handleRemoveConfirm = () => {
    if (!asset || !localeToRemove) return;

    deleteMutation.mutate(
      { assetId: asset.id, locale: localeToRemove },
      {
        onSuccess: ({ data }) => data && onAssetChange(data),
        onSettled: () => setLocaleToRemove(null),
      }
    );
  };

  const renderLocaleRow = (locale: Locale) => {
    if (!asset) return null;

    const localizedFile: AssetLocalizedFileAPI | undefined =
      localizedFiles.find((file) => file.locale === locale);
    const localeName = getLocaleName(locale, interfaceLocale);
    const uploadLabel = localizedFile ? replaceImage : addImage;
    const isEditable = canEditLocale(locale);

    return (
      <AssetFileRow
        key={locale}
        name={localeName}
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
        <PopoverHint hint={copyLocaleUrl}>
          <CopyButton
            content={getAssetLocaleUrl(asset.publicUrl, locale)}
            title={undefined}
            size="icon-md"
            label={`${copyLocaleUrl.value} (${localeName})`}
          />
        </PopoverHint>
        <PopoverHint hint={uploadLabel}>
          <Button
            variant="hoverable"
            color="text"
            size="icon-md"
            Icon={Upload}
            label={`${uploadLabel.value} (${localeName})`}
            disabled={!isEditable || isPending}
            isLoading={
              uploadMutation.isPending &&
              uploadMutation.variables?.locale === locale
            }
            onClick={() => handleUploadRequest(locale)}
          />
        </PopoverHint>
        {localizedFile && (
          <PopoverHint hint={removeImage}>
            <Button
              variant="hoverable"
              color="error"
              size="icon-md"
              Icon={Trash2}
              label={`${removeImage.value} (${localeName})`}
              disabled={!isEditable || isPending}
              onClick={() => setLocaleToRemove(locale)}
            />
          </PopoverHint>
        )}
      </AssetFileRow>
    );
  };

  return (
    <>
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
            <input
              ref={fileInputRef}
              type="file"
              accept={ACCEPTED_ASSET_TYPES}
              className="hidden"
              onChange={handleFileChange}
            />
            <ul className="flex flex-col divide-y divide-neutral/20">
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
              {locales.map(renderLocaleRow)}
            </ul>
            {locales.length === 0 && (
              <p className="pt-3 text-sm text-neutral">{noLocales}</p>
            )}
          </>
        )}
      </Modal>

      <ConfirmModal
        isOpen={localeToRemove !== null}
        onClose={() => setLocaleToRemove(null)}
        onConfirm={handleRemoveConfirm}
        title={
          localeToRemove
            ? `${removeImage.value} (${getLocaleName(localeToRemove, interfaceLocale)})`
            : removeImage
        }
        description={removeConfirmDescription}
        confirmLabel={removeImage.value}
        isDestructive
        isLoading={deleteMutation.isPending}
      />
    </>
  );
};
