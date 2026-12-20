import { CopyToClipboard } from '@intlayer/design-system/copy-to-clipboard';
import { cn } from '@intlayer/design-system/utils';
import type { FC } from 'react';
import { formatShortId } from './utils/shortId';

type CopyableIdProps = {
  /** Full ID, copied on click and shown on hover. */
  id: string;
  /** Shown text, the shortened ID by default. */
  display?: string;
  className?: string;
};

/**
 * Shortened ID that copies the full one on click, like the IDs of the
 * dictionary list.
 */
export const CopyableId: FC<CopyableIdProps> = ({ id, display, className }) => (
  <CopyToClipboard
    text={id}
    size={9}
    className={cn('min-w-0 text-nowrap text-neutral', className)}
  >
    <span dir="ltr" title={id}>
      {display ?? formatShortId(id)}
    </span>
  </CopyToClipboard>
);
