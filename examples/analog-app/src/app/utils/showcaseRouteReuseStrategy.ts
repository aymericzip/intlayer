import {
  type ActivatedRouteSnapshot,
  BaseRouteReuseStrategy,
} from '@angular/router';
import { ShowcaseRoute } from '../showcaseRoute';

/**
 * Whether the route renders the showcase, or is the lazy route of a page file
 * whose child does: Analog nests the route of each `.page.ts` file in one.
 */
const isShowcaseRoute = (route: ActivatedRouteSnapshot): boolean =>
  route.component === ShowcaseRoute ||
  route.firstChild?.component === ShowcaseRoute;

/**
 * `/` (`index.page.ts`) and `/fr` (`[locale].page.ts`) are two routes, and
 * Angular recreates the page when the route changes: every demo would go back
 * to its `@defer` placeholder and the page would jump. This strategy keeps
 * the showcase mounted between the two, as it already is from `/fr` to `/es`;
 * the route resolvers still run, so the head follows the locale.
 */
export class ShowcaseRouteReuseStrategy extends BaseRouteReuseStrategy {
  override shouldReuseRoute(
    future: ActivatedRouteSnapshot,
    current: ActivatedRouteSnapshot
  ): boolean {
    return (
      super.shouldReuseRoute(future, current) ||
      (isShowcaseRoute(future) && isShowcaseRoute(current))
    );
  }
}
