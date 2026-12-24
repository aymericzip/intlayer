import { cn } from '@intlayer/design-system/utils';
import type { FC } from 'react';

type AssetThumbnailProps = {
  src: string;
  alt: string;
  mimeType: string;
  className?: string;
};

/** Preview filling its container: an SVG is shown whole, a photo is cropped. */
export const AssetThumbnail: FC<AssetThumbnailProps> = ({
  src,
  alt,
  mimeType,
  className,
}) => (
  <img
    src={src}
    alt={alt}
    className={cn(
      'size-full',
      mimeType === 'image/svg+xml' ? 'object-contain p-2' : 'object-cover',
      className
    )}
    loading="lazy"
  />
);
