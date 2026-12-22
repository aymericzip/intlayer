import { getIntlayer } from 'intlayer';
import { ShowcasePage } from '../pages/ShowcasePage';
import { getPageMeta } from '../utils/getPageMeta';
import { getRouteLocale } from '../utils/getRouteLocale';
import type { Route } from './+types/($locale)._index';

/**
 * Runs on the server, and at build time for the 19 pre-rendered pages: the
 * locale of the URL and the texts of the `<head>`, in that locale only. The
 * `($locale)` segment of the file name is the optional `params.locale`.
 */
export const loader = ({ params, request }: Route.LoaderArgs) => {
  const locale = getRouteLocale({ params, request });
  const { metadata, hero } = getIntlayer('showcase', locale);

  return {
    locale,
    title: metadata.title,
    description: hero.description,
  };
};

export const meta = ({ loaderData }: Route.MetaArgs) =>
  loaderData ? getPageMeta({ ...loaderData, path: '/' }) : [];

export default ShowcasePage;
