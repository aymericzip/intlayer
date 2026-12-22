import { getSitemap } from '#lib/utils/seoFiles.ts';
import type { RequestHandler } from './$types';

export const prerender = true;

/** Every locale URL of the page, each listing its alternates. */
export const GET: RequestHandler = () =>
  new Response(getSitemap(), {
    headers: { 'Content-Type': 'application/xml' },
  });
