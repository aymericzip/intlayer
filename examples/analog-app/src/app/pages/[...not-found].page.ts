import type { RouteMeta } from '@analogjs/router';
import { NotFound } from '../components/layout/notFound';
import {
  getNotFoundTitle,
  NOT_FOUND_META_TAGS,
  respondNotFound,
} from '../utils/notFoundRouteMeta';

/** Every URL that no page matches, such as `/fr/about`: a 404 page. */
export const routeMeta = {
  title: (_route, state) => getNotFoundTitle(state.url),
  meta: NOT_FOUND_META_TAGS,
  canActivate: [respondNotFound],
} satisfies RouteMeta;

export default NotFound;
