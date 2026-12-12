import { localize } from 'react-intlayer/navigation';
import { Link } from 'react-router';

/**
 * React Router's `Link` for the current locale: `to="/about"` goes to
 * `/fr/about` in French. Pass `locale` to link to another locale.
 */
export const LocalizedLink = localize(Link);
