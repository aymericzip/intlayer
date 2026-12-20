import type { AnchorHTMLAttributes } from 'preact';
import { localize } from 'preact-intlayer/navigation';

/** A plain anchor: `preact-iso` routes the clicks on same-origin links. */
const Anchor = ({ children, ...props }: AnchorHTMLAttributes) => (
  <a {...props}>{children}</a>
);

/**
 * An anchor for the current locale: `href="/about"` goes to `/fr/about` in
 * French. Pass `locale` to link to another locale.
 */
export const LocalizedLink = localize(Anchor);
