import { ShowcaseRoute } from '../showcaseRoute';
import { localeRouteMeta } from '../utils/showcaseRouteMeta';

/**
 * `/fr`, `/he-IL`…: the showcase in every locale but the default one. A
 * dynamic segment matches any word, so `/about` lands here too: the route
 * renders the 404 page, and `localeRouteMeta` sets its head and status.
 */
export const routeMeta = localeRouteMeta;

export default ShowcaseRoute;
