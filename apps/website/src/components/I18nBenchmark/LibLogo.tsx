import { Logo } from '@intlayer/design-system/logo';
import { cn } from '@intlayer/design-system/utils';
import type { FC } from 'react';
import { getLibLogoUrl, isIntlayerLib } from './constants';

const TILE_CLASS_NAME =
  'size-5 shrink-0 rounded-md ring-1 ring-neutral/20 select-none';

/** Icon of a library. Decorative: always shown next to the library name. */
export const LibLogo: FC<{ id: string; className?: string }> = ({
  id,
  className,
}) => {
  if (isIntlayerLib(id)) {
    return (
      <span
        aria-hidden="true"
        className={cn(
          TILE_CLASS_NAME,
          'flex items-center justify-center bg-text text-text-opposite',
          className
        )}
      >
        <Logo className="size-3/5" />
      </span>
    );
  }

  const logoUrl = getLibLogoUrl(id);

  if (!logoUrl) return <span className={cn(TILE_CLASS_NAME, className)} />;

  return (
    <img
      src={logoUrl}
      alt=""
      width={96}
      height={96}
      className={cn(TILE_CLASS_NAME, className)}
    />
  );
};
