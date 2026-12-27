import type { AssetAPI } from '@intlayer/backend-contract/asset';
import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { Maximize2 } from '@intlayer/design-system/icons';
import { PopoverHint } from '@intlayer/design-system/popover';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import {
  AssetLanguagesButton,
  CopyAssetUrlButton,
  DeleteAssetButton,
} from './AssetButtons';
import { formatAssetSize } from './assetFile';
import { AssetName } from './AssetName';
import { AssetThumbnail } from './AssetThumbnail';
import { getAssetPreviewUrl } from './assetUrl';

export type AssetItemProps = {
  asset: AssetAPI;
  isDeleting: boolean;
  isRenaming: boolean;
  /** Absent when the member cannot delete the asset. */
  onDelete?: (assetId: string) => void;
  /** Absent when the member cannot rename the asset. */
  onRename?: (assetId: string, originalName: string) => void;
  onLocalize: (asset: AssetAPI) => void;
  onPreview: (asset: AssetAPI) => void;
};

/** Content of the card of an asset, framed by the grid of the list. */
export const AssetCard: FC<AssetItemProps> = ({
  asset,
  isDeleting,
  isRenaming,
  onDelete,
  onRename,
  onLocalize,
  onPreview,
}) => {
  const { previewLabel } = useIntlayer('assets-dashboard-page');

  return (
    <div className="p-0.5">
      <Container
        roundedSize="xl"
        transparency="none"
        className="relative flex h-36 items-center justify-center overflow-hidden bg-neutral-50 dark:bg-neutral-900"
      >
        <AssetThumbnail
          src={getAssetPreviewUrl(asset)}
          alt={asset.alt ?? asset.originalName}
          mimeType={asset.mimeType}
        />
        <PopoverHint
          hint={previewLabel}
          xAlign="end"
          className="absolute inset-e-1 top-1"
        >
          <Button
            variant="hoverable"
            color="custom"
            size="icon-md"
            roundedSize="sm"
            Icon={Maximize2}
            label={previewLabel.value}
            // Fixed colors, as the image behind does not follow the theme.
            // Important, or the transparent background of the variant wins.
            className="bg-black/45! text-white backdrop-blur-sm hover:bg-black/65!"
            onClick={() => onPreview(asset)}
          />
        </PopoverHint>
      </Container>

      <div className="flex flex-col gap-1 px-1 pt-2 pb-0">
        <AssetName asset={asset} isRenaming={isRenaming} onRename={onRename} />
        <div className="dark:text-neutral-dark flex items-center justify-between text-xs text-neutral">
          {formatAssetSize(asset.size)}
          <AssetLanguagesButton asset={asset} onLocalize={onLocalize} />
        </div>
      </div>
      <div className="flex items-center justify-between px-1 pb-1">
        <CopyAssetUrlButton asset={asset} />
        <DeleteAssetButton
          asset={asset}
          isDeleting={isDeleting}
          onDelete={onDelete}
        />
      </div>
    </div>
  );
};
