import type { AssetAPI } from '@intlayer/backend-contract/asset';
import {
  useDeleteAssetLocalizedFile,
  useUploadAssetLocalizedFile,
} from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { ConfirmModal } from '@intlayer/design-system/confirm-modal';
import { CopyButton } from '@intlayer/design-system/copy-button';
import { Trash2, Upload } from '@intlayer/design-system/icons';
import { PopoverHint } from '@intlayer/design-system/popover';
import type { Locale } from '@intlayer/types/allLocales';
import { getLocaleName } from 'intlayer';
import { type ChangeEvent, type FC, useRef, useState } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { ACCEPTED_ASSET_TYPES } from './assetFile';
import { getAssetLocaleUrl } from './assetUrl';
import { useAssetLocales } from './useAssetLocales';

type AssetLocaleActionsProps = {
  asset: AssetAPI;
  locale: Locale;
  /** Called with the asset once the image of the locale is set or removed. */
  onAssetChange: (asset: AssetAPI) => void;
};

/** Copies the URL of an asset in a locale, sets its image or removes it. */
export const AssetLocaleActions: FC<AssetLocaleActionsProps> = ({
  asset,
  locale,
  onAssetChange,
}) => {
  const {
    addImage,
    replaceImage,
    removeImage,
    removeConfirmDescription,
    copyLocaleUrl,
  } = useIntlayer('asset-locales-modal');
  const { locale: interfaceLocale } = useLocale();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isRemoving, setIsRemoving] = useState(false);
  const { canEditLocale } = useAssetLocales();
  const uploadMutation = useUploadAssetLocalizedFile();
  const deleteMutation = useDeleteAssetLocalizedFile();

  const hasLocalizedFile = asset.localizedFiles?.some(
    (file) => file.locale === locale
  );
  const localeName = getLocaleName(locale, interfaceLocale);
  const uploadLabel = hasLocalizedFile ? replaceImage : addImage;
  const isDisabled =
    !canEditLocale(locale) ||
    uploadMutation.isPending ||
    deleteMutation.isPending;

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';

    if (!file) return;

    uploadMutation.mutate(
      { assetId: asset.id, locale, file },
      { onSuccess: ({ data }) => data && onAssetChange(data) }
    );
  };

  const handleRemoveConfirm = () =>
    deleteMutation.mutate(
      { assetId: asset.id, locale },
      {
        onSuccess: ({ data }) => data && onAssetChange(data),
        onSettled: () => setIsRemoving(false),
      }
    );

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept={ACCEPTED_ASSET_TYPES}
        aria-label={`${uploadLabel.value} (${localeName})`}
        className="hidden"
        onChange={handleFileChange}
      />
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
          disabled={isDisabled}
          isLoading={uploadMutation.isPending}
          onClick={() => fileInputRef.current?.click()}
        />
      </PopoverHint>
      {hasLocalizedFile && (
        <PopoverHint hint={removeImage}>
          <Button
            variant="hoverable"
            color="text"
            className="hover:text-error"
            size="icon-md"
            Icon={Trash2}
            label={`${removeImage.value} (${localeName})`}
            disabled={isDisabled}
            onClick={() => setIsRemoving(true)}
          />
        </PopoverHint>
      )}

      <ConfirmModal
        isOpen={isRemoving}
        onClose={() => setIsRemoving(false)}
        onConfirm={handleRemoveConfirm}
        title={`${removeImage.value} (${localeName})`}
        description={removeConfirmDescription}
        confirmLabel={removeImage.value}
        isDestructive
        isLoading={deleteMutation.isPending}
      />
    </>
  );
};
