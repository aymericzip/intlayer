import { localize } from 'react-intlayer/navigation';
import { Link } from 'react-router';

/**
 * React Router's `Link` for the current locale: `to="/server-content"` goes to
 * `/fr/server-content` in French.
 */
export const LocalizedLink = localize(Link);
