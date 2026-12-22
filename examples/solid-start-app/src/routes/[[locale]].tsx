import type { RouteDefinition, RouteSectionProps } from '@solidjs/router';
import { locales } from 'intlayer';
import type { Component } from 'solid-js';

/**
 * The optional `[[locale]]` segment (`/:locale?`): `/` for the default
 * locale, `/fr`, `/he-IL`… for the others. `matchFilters` accepts configured
 * locales only, so `/unknown` falls through to the localized 404 page instead
 * of rendering the home page with `locale=unknown`.
 */
export const route = {
  matchFilters: {
    locale: [...locales],
  },
} satisfies RouteDefinition;

const LocaleLayout: Component<RouteSectionProps> = (props) => (
  <>{props.children}</>
);

export default LocaleLayout;
