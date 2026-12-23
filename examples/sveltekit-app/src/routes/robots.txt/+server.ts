import { getRobots } from '#lib/utils/seoFiles.ts';
import type { RequestHandler } from './$types';

export const prerender = true;

/** Lets every crawler in and gives them the absolute URL of the sitemap. */
export const GET: RequestHandler = () =>
  new Response(getRobots(), {
    headers: { 'Content-Type': 'text/plain' },
  });
