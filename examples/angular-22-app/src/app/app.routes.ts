import type { Routes } from '@angular/router';
import { localeMap } from 'intlayer';
import { NotFound } from './components/layout/notFound';
import { Page } from './page';

/**
 * One route per locale, built with `localeMap`: `''` for English (the default
 * locale has no prefix), `fr` and `es` for the others. The page reads its
 * locale from the route data.
 *
 * Any other URL (`/nope`, `/fr/nope`) is the 404 page, in the locale of its
 * prefix. `**` cannot be pre-rendered, so `404` and `fr/404`… are routes too:
 * the build writes them, and `scripts/writeSeoFiles.ts` turns them into
 * `404.html` and `fr/404.html`.
 */
export const routes: Routes = [
  ...localeMap(({ locale, urlPrefix }) => ({
    path: urlPrefix.replace(/^\//, ''),
    pathMatch: 'full' as const,
    component: Page,
    data: { locale },
  })),
  ...localeMap(({ urlPrefix }) => ({
    path: `${urlPrefix}/404`.replace(/^\//, ''),
    component: NotFound,
  })),
  { path: '**', component: NotFound },
];
