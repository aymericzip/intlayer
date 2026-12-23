import { provideFileRouter } from '@analogjs/router';
import { provideHttpClient, withFetch } from '@angular/common/http';
import {
  type ApplicationConfig,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import {
  provideClientHydration,
  withEventReplay,
  withIncrementalHydration,
} from '@angular/platform-browser';
import { RouteReuseStrategy, withInMemoryScrolling } from '@angular/router';
import { provideIntlayer } from 'angular-intlayer';
import { provideIntlayerMarkdownComponents } from 'angular-intlayer/markdown';
import { Callout } from './components/markdown/callout';
import { ShowcaseRouteReuseStrategy } from './utils/showcaseRouteReuseStrategy';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // Routes from the files of `src/app/pages`; `#locale` links scroll to
    // their card
    provideFileRouter(withInMemoryScrolling({ anchorScrolling: 'enabled' })),
    // Keeps the page mounted when the locale switch goes from `/` to `/fr`
    { provide: RouteReuseStrategy, useClass: ShowcaseRouteReuseStrategy },
    provideHttpClient(withFetch()),
    // The server renders every locale: the browser hydrates that HTML, each
    // demo when it nears the viewport (`@defer (hydrate on viewport)`)
    provideClientHydration(withEventReplay(), withIncrementalHydration()),
    provideIntlayer(),
    // Components available to every Markdown node of the app (MDX)
    provideIntlayerMarkdownComponents({ Callout }),
  ],
};
