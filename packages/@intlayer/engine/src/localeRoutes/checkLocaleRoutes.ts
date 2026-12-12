import { join } from 'node:path';
import { getAppLogger } from '@intlayer/config/logger';
import type { NavigationAlias } from '@intlayer/config/navigationAliases';
import { getRouteSegmentParam } from '@intlayer/core/localization';
import type { IntlayerConfig } from '@intlayer/types/config';
import { runOnce } from '../utils/runOnce';
import { detectFileRouter } from './fileRouters';
import {
  findLocaleRouteSegments,
  LOCALE_PARAMS,
} from './findLocaleRouteSegments';
import {
  formatLocaleRouteIssue,
  getLocaleRouteIssues,
} from './getLocaleRouteIssues';

export type CheckLocaleRoutesOptions = {
  /** Navigation aliases of the bundler plugin: their `prefix` must be the one of the routes. */
  navigation?: readonly NavigationAlias[];
};

/**
 * Warns when the routes of the project do not fit its routing mode: no locale
 * segment while the mode puts the locale in the URL, a required segment where
 * the default locale has none, or a navigation `prefix` other than the routes'
 * segment. Routers declaring their routes in files only (TanStack Router,
 * React Router, Next.js, SvelteKit, SolidStart, Astro, Expo Router).
 *
 * Runs once for the processes starting together (Next.js workers).
 */
export const checkLocaleRoutes = (
  configuration: IntlayerConfig,
  { navigation = [] }: CheckLocaleRoutesOptions = {}
): void => {
  const { baseDir, cacheDir } = configuration.system;

  runOnce(
    join(cacheDir, 'intlayer-locale-routes-checked.lock'),
    () => {
      const router = detectFileRouter(baseDir);

      if (!router) return;

      const navigationOptions = navigation.flatMap(({ options }) =>
        options ? [options] : []
      );
      const navigationPrefixes = navigationOptions.flatMap(({ prefix }) =>
        prefix ? [prefix] : []
      );
      const scan = findLocaleRouteSegments(baseDir, router, [
        ...LOCALE_PARAMS,
        ...navigationOptions.flatMap(
          ({ prefix, localeParam }) =>
            localeParam ??
            (prefix ? getRouteSegmentParam(prefix) : undefined) ??
            []
        ),
      ]);

      if (!scan) return;

      const appLogger = getAppLogger(configuration);
      const issues = getLocaleRouteIssues({
        router,
        scan,
        routing: configuration.routing,
        navigationPrefixes,
      });

      for (const issue of issues) {
        appLogger(
          formatLocaleRouteIssue(issue, {
            router,
            mode: configuration.routing.mode,
          }),
          { level: 'warn' }
        );
      }
    },
    { cacheTimeoutMs: 1000 * 60 }
  ).catch(() => undefined);
};
