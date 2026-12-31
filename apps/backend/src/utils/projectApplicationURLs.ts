import { isIP } from 'node:net';
import {
  getApplicationURLs,
  isFromApplicationDomain,
  isLocalURL,
} from '@intlayer/config/utils';
import { getDomainOrigin } from '@intlayer/core/localization';

type ApplicationURLConfiguration = {
  editor?: { applicationURL?: string; otherApplicationURLs?: string[] };
  /** Domains of the locales. */
  analytics?: { domains?: string[] };
};

type EnvironmentApplication = {
  isDefault?: boolean;
  configuration?: ApplicationURLConfiguration;
};

/** Part of a project, stored or mapped, its application URLs are read from. */
type ProjectApplication<Environment extends EnvironmentApplication> = {
  configuration?: ApplicationURLConfiguration;
  environments?: Environment[];
};

/** Mongoose projection of the fields read by {@link getProjectApplicationURLs}. */
export const APPLICATION_URL_FIELDS = [
  'editor.applicationURL',
  'editor.otherApplicationURLs',
  'analytics.domains',
]
  .flatMap((field) => [
    `configuration.${field}`,
    `environments.configuration.${field}`,
  ])
  .join(' ');

/**
 * URLs a project is served on: its own, then those of each environment, with
 * their other domains.
 *
 * @param project - Project, with its environments.
 */
export const getProjectApplicationURLs = <
  Environment extends EnvironmentApplication,
>({
  configuration,
  environments = [],
}: ProjectApplication<Environment>): string[] => {
  const applicationURLs = [
    configuration,
    ...environments.map((environment) => environment.configuration),
  ].flatMap((source) => [
    ...getApplicationURLs(source?.editor),
    ...(source?.analytics?.domains ?? []).map(getDomainOrigin),
  ]);

  return [...new Set(applicationURLs)];
};

/**
 * URL an environment is served on. An environment without its own URL uses the
 * one of the project, which is the one of production.
 *
 * @param project - Project of the environment.
 * @param environment - Environment, nothing for production.
 */
export const getEnvironmentApplicationURL = <
  Environment extends EnvironmentApplication,
>(
  project: ProjectApplication<Environment>,
  environment?: EnvironmentApplication | null
): string | undefined => {
  const projectURL = project.configuration?.editor?.applicationURL;
  const environmentURL = environment?.configuration?.editor?.applicationURL;

  return (
    (environment?.isDefault
      ? projectURL || environmentURL
      : environmentURL || projectURL) || undefined
  );
};

/**
 * Whether a request comes from a domain a project is served on.
 *
 * @param origin - `Origin` header of the request, or URL of a page.
 * @param applicationURLs - Result of {@link getProjectApplicationURLs}.
 */
export const isFromProjectDomain = (
  origin: string | undefined,
  applicationURLs: readonly string[]
): boolean =>
  applicationURLs.some((applicationURL) =>
    isFromApplicationDomain(origin, applicationURL)
  );

/**
 * Domain of an `Origin` header, without `www.`.
 *
 * @param origin - `Origin` header of the request.
 * @returns `undefined` for a local page, an IP address or an invalid origin.
 */
export const getOriginDomain = (
  origin: string | undefined
): string | undefined => {
  if (!origin || !URL.canParse(origin) || isLocalURL(origin)) return undefined;

  const { hostname } = new URL(origin);
  const isDomainName =
    hostname.includes('.') && !hostname.startsWith('[') && !isIP(hostname);

  return isDomainName ? hostname.replace(/^www\./, '') : undefined;
};

/** What serves a page: an environment, or production when `null`. */
export type SiteApplication<Environment> = {
  applicationURL: string;
  environment: Environment | null;
};

/**
 * Finds the environment that serves a page. The most precise domain wins:
 * `staging.example.com` over `example.com`, then production.
 *
 * @param project - Project, with its environments.
 * @param url - Absolute URL of the page.
 * @returns `null` when the project is not served on this domain.
 */
export const findSiteApplication = <Environment extends EnvironmentApplication>(
  project: ProjectApplication<Environment>,
  url: string
): SiteApplication<Environment> | null => {
  const applications: SiteApplication<Environment>[] = [
    null,
    ...(project.environments ?? []),
  ].flatMap((environment) => {
    const { editor } = (environment ?? project).configuration ?? {};

    return getApplicationURLs(editor)
      .filter((applicationURL) => isFromApplicationDomain(url, applicationURL))
      .map((applicationURL) => ({
        applicationURL,
        environment: environment?.isDefault ? null : environment,
      }));
  });

  const getDomainLength = ({
    applicationURL,
  }: SiteApplication<Environment>): number =>
    new URL(applicationURL).hostname.replace(/^www\./, '').length;

  return (
    applications.sort(
      (first, second) => getDomainLength(second) - getDomainLength(first)
    )[0] ?? null
  );
};
