import {
  type ActivatedRouteSnapshot,
  BaseRouteReuseStrategy,
} from '@angular/router';
import { Page } from '../page';

/** Whether the route renders the showcase page of a locale. */
const isShowcaseRoute = (route: ActivatedRouteSnapshot): boolean =>
  route.component === Page;

/**
 * `/`, `/fr` and `/es` are one route per locale, and Angular recreates the
 * component when the route changes: every demo would lose its state and go
 * back to its `@defer` placeholder. This strategy keeps the page mounted from
 * one locale to the other; its route data emits the new locale.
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
