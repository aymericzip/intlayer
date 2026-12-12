import { A } from '@solidjs/router';
import { localize } from 'solid-intlayer/navigation';

/**
 * `<A>` from `@solidjs/router` for the current locale: `href="/about"` goes to
 * `/fr/about` in French. Pass `locale` to link to another locale.
 */
export const LocalizedLink = localize(A);
