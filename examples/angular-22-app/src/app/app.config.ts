import {
  type ApplicationConfig,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import {
  provideClientHydration,
  withEventReplay,
  withIncrementalHydration,
} from '@angular/platform-browser';
import {
  provideRouter,
  RouteReuseStrategy,
  withInMemoryScrolling,
} from '@angular/router';
import { provideIntlayer } from 'angular-intlayer';
import { provideIntlayerMarkdownComponents } from 'angular-intlayer/markdown';
import { routes } from './app.routes';
import { Callout } from './components/markdown/callout';
import { ShowcaseRouteReuseStrategy } from './utils/showcaseRouteReuseStrategy';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      // `#locale` links scroll to their card
      withInMemoryScrolling({ anchorScrolling: 'enabled' })
    ),
    // Keeps the page mounted when the locale switch goes from `/` to `/fr`
    { provide: RouteReuseStrategy, useClass: ShowcaseRouteReuseStrategy },
    // The build pre-renders every locale: the browser hydrates that HTML,
    // each demo when it nears the viewport (`@defer (hydrate on viewport)`)
    provideClientHydration(withEventReplay(), withIncrementalHydration()),
    provideIntlayer(),
    // Components available to every Markdown node of the app (MDX)
    provideIntlayerMarkdownComponents({ Callout }),
  ],
};
