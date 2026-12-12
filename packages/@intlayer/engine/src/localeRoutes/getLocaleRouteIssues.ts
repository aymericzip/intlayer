import * as ANSIColors from '@intlayer/config/colors';
import { colorize, colorizePath } from '@intlayer/config/logger';
import type { RoutingConfig } from '@intlayer/types/config';
import type { FileRouter, RouteSource } from './fileRouters';
import type {
  FoundLocaleSegment,
  LocaleRoutesScan,
} from './findLocaleRouteSegments';

/** A mismatch between the routes of a project and its routing mode. */
export type LocaleRouteIssue =
  /** The mode puts the locale in the URL path, no route holds it. */
  | { type: 'missing-segment'; source: RouteSource; suggestedSegment: string }
  /** `prefix-no-default` serves the default locale without segment, the router has no optional one. */
  | { type: 'no-optional-segment' }
  /** `prefix-no-default` serves the default locale without segment, the routes require one. */
  | {
      type: 'required-segment';
      found: FoundLocaleSegment;
      suggestedSegment: string;
    }
  /** The mode keeps the locale out of the URL path, the routes require it. */
  | { type: 'unexpected-segment'; found: FoundLocaleSegment }
  /** Localized links get another locale segment than the routes. */
  | { type: 'navigation-prefix'; prefix: string; found: FoundLocaleSegment };

export type GetLocaleRouteIssuesOptions = {
  router: FileRouter;
  scan: LocaleRoutesScan;
  routing: Pick<RoutingConfig, 'mode' | 'domains'>;
  /** Locale segments the navigation plugin prefixes links with. */
  navigationPrefixes?: readonly string[];
};

/** Mismatches between the locale segments of the routes and the routing mode. */
export const getLocaleRouteIssues = ({
  router,
  scan: { source, segments },
  routing: { mode, domains },
  navigationPrefixes = [],
}: GetLocaleRouteIssuesOptions): LocaleRouteIssue[] => {
  const { suggestedSegments } = source.convention;
  const requiredSegment = segments.find(({ isOptional }) => !isOptional);

  if (mode === 'no-prefix' || mode === 'search-params') {
    return requiredSegment
      ? [{ type: 'unexpected-segment', found: requiredSegment }]
      : [];
  }

  const isOptionalSegmentNeeded =
    mode === 'prefix-no-default' && !router.isDefaultLocaleRewritten;
  const issues: LocaleRouteIssue[] = [];

  if (isOptionalSegmentNeeded && !suggestedSegments.optional) {
    issues.push({ type: 'no-optional-segment' });
  }

  const [firstSegment] = segments;

  if (!firstSegment) {
    // Locales served from their own domain need no segment
    if (Object.keys(domains ?? {}).length === 0) {
      issues.push({
        type: 'missing-segment',
        source,
        suggestedSegment:
          (isOptionalSegmentNeeded && suggestedSegments.optional) ||
          suggestedSegments.required,
      });
    }

    return issues;
  }

  if (
    isOptionalSegmentNeeded &&
    suggestedSegments.optional &&
    requiredSegment
  ) {
    return [
      ...issues,
      {
        type: 'required-segment',
        found: requiredSegment,
        suggestedSegment: suggestedSegments.optional.replace(
          'locale',
          requiredSegment.param
        ),
      },
    ];
  }

  for (const prefix of navigationPrefixes) {
    if (!segments.some(({ segment }) => segment === prefix)) {
      issues.push({ type: 'navigation-prefix', prefix, found: firstSegment });
    }
  }

  return issues;
};

const formatCode = (value: string): string => colorize(value, ANSIColors.BLUE);

const formatFound = ({ segment, filePath }: FoundLocaleSegment): string =>
  `${formatCode(segment)} (${colorizePath(filePath)})`;

/** Message of an issue, with its fix. */
export const formatLocaleRouteIssue = (
  issue: LocaleRouteIssue,
  { router, mode }: { router: FileRouter; mode: RoutingConfig['mode'] }
): string => {
  const formattedMode = formatCode(`"${mode}"`);
  const setMode = (value: RoutingConfig['mode']): string =>
    `set ${formatCode('routing.mode')} to ${formatCode(`"${value}"`)}`;

  switch (issue.type) {
    case 'missing-segment': {
      const { source, suggestedSegment } = issue;
      const fix =
        source.kind === 'directory'
          ? `Move your routes under ${colorizePath(`${source.path}/${suggestedSegment}`)}`
          : `Prefix the route paths of ${colorizePath(source.path)} with ${formatCode(suggestedSegment)}`;

      return `No route holds the locale, but routing mode ${formattedMode} puts it in the URL: localized URLs will not match. ${fix}, or ${setMode('no-prefix')}.`;
    }
    case 'no-optional-segment':
      return `${router.name} has no optional route segment, so routing mode ${formattedMode} cannot serve the default locale without prefix: ${setMode('prefix-all')}.`;
    case 'required-segment':
      return `${formatFound(issue.found)} requires the locale, but routing mode ${formattedMode} serves the default locale without it: its URLs will not match. Use ${formatCode(issue.suggestedSegment)} instead, or ${setMode('prefix-all')}.`;
    case 'unexpected-segment':
      return `${formatFound(issue.found)} requires the locale, but routing mode ${formattedMode} keeps it out of the URL: URLs will not match. Move your routes out of it, or ${setMode('prefix-no-default')}.`;
    case 'navigation-prefix':
      return `Localized links are prefixed with ${formatCode(issue.prefix)}, but your routes use ${formatFound(issue.found)}: pass ${formatCode(`prefix: "${issue.found.segment}"`)} to the navigation preset.`;
  }
};
