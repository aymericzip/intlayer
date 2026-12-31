import type { AssetAPI } from '@intlayer/backend-contract/asset';
import { Button } from '@intlayer/design-system/button';
import { CopyButton } from '@intlayer/design-system/copy-button';
import { Languages, Trash2 } from '@intlayer/design-system/icons';
import { PopoverHint } from '@intlayer/design-system/popover';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';

/** Copies the URL of an asset, shared by every language. */
export const CopyAssetUrlButton: FC<{ asset: AssetAPI }> = ({ asset }) => {
  const { copyUrlDetails } = useIntlayer('assets-dashboard-page');

  return (
    <PopoverHint hint={copyUrlDetails}>
      <CopyButton
        content={asset.publicUrl}
        title={undefined}
        variant="hoverable"
        color="text"
        size="icon-md"
      />
    </PopoverHint>
  );
};

type AssetLanguagesButtonProps = {
  asset: AssetAPI;
  onLocalize: (asset: AssetAPI) => void;
};

/** Opens the languages of an asset, and counts the ones it has an image for. */
export const AssetLanguagesButton: FC<AssetLanguagesButtonProps> = ({
  asset,
  onLocalize,
}) => {
  const { languagesDetails } = useIntlayer('assets-dashboard-page');
  const { title: languagesLabel } = useIntlayer('asset-locales-modal');
  const localizedFilesCount = asset.localizedFiles?.length ?? 0;

  return (
    <PopoverHint hint={languagesDetails} xAlign="end">
      <Button
        variant="hoverable"
        color="text"
        size="icon-md"
        label={languagesLabel.value}
        onClick={() => onLocalize(asset)}
      >
        <span className="flex items-center gap-1 text-xs">
          {localizedFilesCount > 0 && localizedFilesCount + 1}
          <Languages className="size-4" aria-hidden />
        </span>
      </Button>
    </PopoverHint>
  );
};

type DeleteAssetButtonProps = {
  asset: AssetAPI;
  isDeleting: boolean;
  /** Absent when the member cannot delete the asset: nothing is shown. */
  onDelete?: (assetId: string) => void;
};

/** Asks to delete an asset, in every language. */
export const DeleteAssetButton: FC<DeleteAssetButtonProps> = ({
  asset,
  isDeleting,
  onDelete,
}) => {
  const { deleteLabel, deleteDetails } = useIntlayer('assets-dashboard-page');

  if (!onDelete) return null;

  return (
    <PopoverHint hint={deleteDetails}>
      <Button
        variant="hoverable"
        color="text"
        className="hover:text-error"
        size="icon-md"
        Icon={Trash2}
        label={deleteLabel.value}
        isLoading={isDeleting}
        onClick={() => onDelete(asset.id)}
      />
    </PopoverHint>
  );
};
