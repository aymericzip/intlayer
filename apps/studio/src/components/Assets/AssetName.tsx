import type { AssetAPI } from '@intlayer/backend-contract/asset';
import { Button } from '@intlayer/design-system/button';
import { Pencil } from '@intlayer/design-system/icons';
import { Input } from '@intlayer/design-system/input';
import { PopoverHint } from '@intlayer/design-system/popover';
import { type FC, type KeyboardEvent, useState } from 'react';
import { useIntlayer } from 'react-intlayer';

type AssetNameProps = {
  asset: AssetAPI;
  isRenaming: boolean;
  /** Absent when the member cannot rename the asset. */
  onRename?: (assetId: string, originalName: string) => void;
};

/** Name of an asset, renamed in place. */
export const AssetName: FC<AssetNameProps> = ({
  asset,
  isRenaming,
  onRename,
}) => {
  const { renameLabel, renameDetails } = useIntlayer('assets-dashboard-page');
  const [renameValue, setRenameValue] = useState(asset.originalName);
  const [isEditing, setIsEditing] = useState(false);

  const handleSubmit = () => {
    const trimmedName = renameValue.trim();

    if (trimmedName && trimmedName !== asset.originalName) {
      onRename?.(asset.id, trimmedName);
    }
    setIsEditing(false);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') handleSubmit();
    if (event.key === 'Escape') setIsEditing(false);
  };

  const handleEdit = () => {
    setRenameValue(asset.originalName);
    setIsEditing(true);
  };

  if (isEditing) {
    return (
      <Input
        // oxlint-disable-next-line jsx-a11y/no-autofocus -- opened by the member to type in it
        autoFocus
        aria-label={renameLabel.value}
        value={renameValue}
        size="sm"
        variant="invisible"
        className="w-full truncate text-xs font-medium"
        onChange={(event) => setRenameValue(event.target.value)}
        onBlur={handleSubmit}
        onKeyDown={handleKeyDown}
      />
    );
  }

  return (
    <div className="flex min-w-0 items-center gap-1">
      <bdi
        className="min-w-0 truncate text-xs font-medium"
        title={asset.originalName}
      >
        {isRenaming ? renameValue : asset.originalName}
      </bdi>
      {onRename && (
        <PopoverHint hint={renameDetails} className="shrink-0">
          <Button
            variant="hoverable"
            color="text"
            size="icon-md"
            Icon={Pencil}
            label={renameLabel.value}
            isLoading={isRenaming}
            onClick={handleEdit}
          />
        </PopoverHint>
      )}
    </div>
  );
};
