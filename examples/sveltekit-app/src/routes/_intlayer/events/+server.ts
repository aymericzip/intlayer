import type { RequestHandler } from './$types';

/**
 * Live Content stream when the app runs without `intlayer live` (which serves
 * `/_intlayer/*` itself): 204 tells the browser's `EventSource` to stop
 * reconnecting.
 */
export const GET: RequestHandler = () => new Response(null, { status: 204 });
