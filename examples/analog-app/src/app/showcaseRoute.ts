import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, type ParamMap } from '@angular/router';
import { map } from 'rxjs';
import { NotFound } from './components/layout/notFound';
import { ShowcasePage } from './showcasePage';
import { isLocaleParam } from './utils/showcaseRouteMeta';

/** `/` has no `:locale` param; `/fr` has a valid one; `/about` has not. */
const isShowcaseUrl = (paramMap: ParamMap): boolean =>
  !paramMap.has('locale') || isLocaleParam(paramMap);

/**
 * Component of `index.page.ts` and `[locale].page.ts`: the showcase, or the
 * 404 page when the dynamic segment is not a locale (`/about`).
 */
@Component({
  selector: 'app-showcase-route',
  imports: [NotFound, ShowcasePage],
  template: `
    @if (isShowcase()) {
      <app-showcase-page />
    } @else {
      <app-not-found />
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShowcaseRoute {
  protected readonly isShowcase = toSignal(
    inject(ActivatedRoute).paramMap.pipe(map(isShowcaseUrl)),
    { requireSync: true }
  );
}
