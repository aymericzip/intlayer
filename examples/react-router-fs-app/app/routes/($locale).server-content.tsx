import { getServerContent } from '../.server/serverContent';
import { ServerContentPage } from '../pages/ServerContentPage';
import { getPageMeta } from '../utils/getPageMeta';
import { getRouteLocale } from '../utils/getRouteLocale';
import type { Route } from './+types/($locale).server-content';

/**
 * Runs on the server only, for the first page and for each navigation: this
 * page is rendered on request, as it shows the `Accept-Language` header.
 */
export const loader = ({ params, request }: Route.LoaderArgs) => {
  const locale = getRouteLocale({ params, request });

  return { locale, content: getServerContent(locale, request) };
};

export const meta = ({ loaderData }: Route.MetaArgs) =>
  loaderData
    ? getPageMeta({
        ...loaderData.content,
        locale: loaderData.locale,
        path: '/server-content',
      })
    : [];

const ServerContentRoute = ({ loaderData }: Route.ComponentProps) => (
  <ServerContentPage content={loaderData.content} />
);

export default ServerContentRoute;
