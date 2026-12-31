import type { AssetAPI } from '@intlayer/backend-contract/asset';
import { Button } from '@intlayer/design-system/button';
import { Carousel } from '@intlayer/design-system/carousel';
import { CopyButton } from '@intlayer/design-system/copy-button';
import { Trash2 } from '@intlayer/design-system/icons';
import { Modal } from '@intlayer/design-system/modal';
import { PopoverHint } from '@intlayer/design-system/popover';
import { Tag } from '@intlayer/design-system/tag';
import { cn } from '@intlayer/design-system/utils';
import { getLocaleName } from 'intlayer';
import type { FC, ReactNode, SyntheticEvent } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { formatAssetSize } from './assetFile';
import { AssetLocaleActions } from './AssetLocaleActions';
import { getAssetPreviewUrl } from './assetUrl';

/** Keeps a press on the actions, or on their modal, from dragging the slides. */
const stopPropagation = (event: SyntheticEvent): void =>
  event.stopPropagation();

/**
 * As wide as the modal, whose padding it covers, with sides fading out the
 * slides behind. Not a `ScrollFade`: the slides move without scrolling. The
 * fade stays narrower than the space left beside the current slide.
 */
const CAROUSEL_CLASS_NAME =
  '-mx-6 w-auto mask-[linear-gradient(to_right,transparent,black_min(10%,6rem),black_calc(100%-min(10%,6rem)),transparent)]';

type AssetPreviewSlideProps = {
  src: string;
  alt: string;
  /** Tells the default image from the translations. */
  tag: ReactNode;
  file: { originalName: string; size: number };
  /** The default image, which stands out from its translations. */
  isDefault?: boolean;
  /** Actions on the image. */
  children: ReactNode;
};

const AssetPreviewSlide: FC<AssetPreviewSlideProps> = ({
  src,
  alt,
  tag,
  file,
  isDefault = false,
  children,
}) => (
  <figure
    className={cn(
      'flex w-[min(70vw,48rem)] flex-col overflow-hidden rounded-2xl border bg-card',
      isDefault ? 'border-2 border-text' : 'border-dashed border-neutral'
    )}
  >
    <img
      src={src}
      alt={alt}
      draggable={false}
      className="h-[50dvh] w-full bg-neutral-50 object-contain dark:bg-neutral-900"
    />
    <figcaption className="flex items-center gap-3 p-3">
      <Tag
        size="sm"
        color={isDefault ? 'text' : 'neutral'}
        className="shrink-0"
      >
        {tag}
      </Tag>
      <bdi
        className="min-w-0 flex-1 truncate text-xs text-neutral"
        title={file.originalName}
      >
        {file.originalName} · {formatAssetSize(file.size)}
      </bdi>
      {/* oxlint-disable-next-line jsx-a11y/no-static-element-interactions -- only stops the drag of the carousel */}
      <span
        className="flex shrink-0 items-center gap-1"
        onMouseDown={stopPropagation}
        onTouchStart={stopPropagation}
      >
        {children}
      </span>
    </figcaption>
  </figure>
);

type AssetPreviewModalProps = {
  /** Asset to show; the modal is closed without one. */
  asset: AssetAPI | null;
  onClose: () => void;
  /** Called with the asset once a translation is replaced or removed. */
  onAssetChange: (asset: AssetAPI) => void;
  /** Asks to delete the asset, in every language. Absent when not allowed. */
  onDelete?: (assetId: string) => void;
};

/** Shows the default image of an asset, then its translations, in large. */
export const AssetPreviewModal: FC<AssetPreviewModalProps> = ({
  asset,
  onClose,
  onAssetChange,
  onDelete,
}) => {
  const { defaultImage } = useIntlayer('asset-locales-modal');
  const { copyUrlDetails, deleteDetails, deleteLabel } = useIntlayer(
    'assets-dashboard-page'
  );
  const { locale: interfaceLocale } = useLocale();

  const localizedFiles = asset?.localizedFiles ?? [];

  return (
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
        // Back to the default image once a slide is gone
        <Carousel key={localizedFiles.length} className={CAROUSEL_CLASS_NAME}>
          <Carousel.Item>
            <AssetPreviewSlide
              isDefault
              src={getAssetPreviewUrl(asset)}
              alt={asset.alt ?? asset.originalName}
              tag={defaultImage}
              file={asset}
            >
              <PopoverHint hint={copyUrlDetails}>
                <CopyButton
                  content={asset.publicUrl}
                  title={undefined}
                  size="icon-md"
                />
              </PopoverHint>
              {onDelete && (
                <PopoverHint hint={deleteDetails}>
                  <Button
                    variant="hoverable"
                    color="text"
                    className="hover:text-error"
                    size="icon-md"
                    Icon={Trash2}
                    label={deleteLabel.value}
                    onClick={() => onDelete(asset.id)}
                  />
                </PopoverHint>
              )}
            </AssetPreviewSlide>
          </Carousel.Item>
          {localizedFiles.map((localizedFile) => {
            const localeName = getLocaleName(
              localizedFile.locale,
              interfaceLocale
            );

            return (
              <Carousel.Item key={localizedFile.locale}>
                <AssetPreviewSlide
                  src={localizedFile.publicUrl}
                  alt={`${asset.alt ?? asset.originalName} (${localeName})`}
                  tag={localeName}
                  file={localizedFile}
                >
                  <AssetLocaleActions
                    asset={asset}
                    locale={localizedFile.locale}
                    onAssetChange={onAssetChange}
                  />
                </AssetPreviewSlide>
              </Carousel.Item>
            );
          })}
          <Carousel.Indicators />
        </Carousel>
      )}
    </Modal>
  );
};
