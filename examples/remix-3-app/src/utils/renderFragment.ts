import type { RemixNode } from 'remix/component';

/** Header the `<Frame>` requests carry, from the server and the browser. */
const FRAME_HEADER = 'X-Remix-Frame';

type FragmentContext = {
  request: Request;
  render: (node: RemixNode, init?: ResponseInit) => Response;
};

/**
 * Renders the HTML fragment of a `<Frame>`. Only frame requests get it: the
 * renderer demos echo the source they receive, and an address typed in the
 * browser must not render it as a page. Never indexed.
 */
export const renderFragment = (
  context: FragmentContext,
  node: RemixNode
): Response => {
  if (context.request.headers.get(FRAME_HEADER) !== 'true') {
    return new Response('Not Found', {
      status: 404,
      headers: { 'X-Robots-Tag': 'noindex' },
    });
  }

  return context.render(node, { headers: { 'X-Robots-Tag': 'noindex' } });
};
