import { Logo } from '@intlayer/design-system/logo';
import { cn } from '@intlayer/design-system/utils';
import type { FC } from 'react';
import { getLibLogoUrl, isIntlayerLib, isMonochromeLogo } from './constants';

const LibLogoImage: FC<{ id: string }> = ({ id }) => {
  if (isIntlayerLib(id)) return <Logo className="size-full" />;

  const logoUrl = getLibLogoUrl(id);

  if (!logoUrl) {
    return (
      <span className="text-xs leading-none font-medium uppercase">
        {id.match(/[a-z]/i)?.[0]}
      </span>
    );
  }

  if (isMonochromeLogo(logoUrl)) {
    return (
      <span
        className="size-full bg-text mask-contain mask-center mask-no-repeat"
        style={{ maskImage: `url("${logoUrl}")` }}
      />
    );
  }

  return (
    <img
      src={logoUrl}
      alt=""
      width={96}
      height={96}
      loading="lazy"
      decoding="async"
      className="size-full object-contain"
    />
  );
};

/**
 * Icon of a library on a translucent tile. Decorative: always shown next to
 * the library name.
 */
export const LibLogo: FC<{ id: string; className?: string }> = ({
  id,
  className,
}) => (
  <span
    aria-hidden="true"
    className={cn(
      'flex size-6 shrink-0 items-center justify-center rounded-md bg-text/8 p-1 text-text select-none',
      className
    )}
  >
    <LibLogoImage id={id} />
  </span>
);
