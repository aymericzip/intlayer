import type { AssetAPI } from '@intlayer/backend-contract/asset';
import { Modal } from '@intlayer/design-system/modal';
import type { FC } from 'react';
import { getAssetPreviewUrl } from './assetUrl';

type AssetPreviewModalProps = {
  /** Asset to show; the modal is closed without one. */
  asset: AssetAPI | null;
  onClose: () => void;
};

/** Shows the default image of an asset, as large as the screen allows. */
export const AssetPreviewModal: FC<AssetPreviewModalProps> = ({
  asset,
  onClose,
}) => (
  <Modal
    isOpen={asset !== null}
    onClose={onClose}
    title={
      asset && (
        <bdi className="block truncate" title={asset.originalName}>
          {asset.originalName}
        </bdi>
      )
    }
    hasCloseButton
    size="xl"
    padding="md"
  >
    {asset && (
      <img
        src={getAssetPreviewUrl(asset)}
        alt={asset.alt ?? asset.originalName}
        className="h-[70dvh] w-full object-contain"
      />
    )}
  </Modal>
);
