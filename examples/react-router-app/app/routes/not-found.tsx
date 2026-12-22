import { data } from 'react-router';

/**
 * Splat route: every URL that no other route matches, such as `/fr/nope`. Its
 * 404 is rendered by the root `ErrorBoundary`, in the locale of the URL.
 * Without it, the page is the same but the server logs "No route matches URL"
 * with a stack trace for each request.
 */
export const loader = () => {
  throw data(null, { status: 404 });
};

/** Never rendered: the loader always throws. */
const NotFoundRoute = () => null;

export default NotFoundRoute;
