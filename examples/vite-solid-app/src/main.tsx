/* @refresh reload */
import { hydrate, render } from '@solidjs/web';
import { Router } from './Router';
import './index.css';

/** `/fr/`, `/fr.html` and `/fr/index.html` are the page `/fr`. */
const normalizePath = (path: string): string =>
  path.replace(/(\/index)?\.html$|\/$/, '') || '/';

/**
 * Whether the root holds the pre-render of the current URL. A static host
 * answers `/fr/nope` with `404.html` and `vite preview` with `index.html`:
 * that HTML is of another URL, so it is rendered again, not hydrated.
 */
const isPrerenderedForLocation = (element: HTMLElement): boolean => {
  const { prerenderedPath } = element.dataset;

  return (
    prerenderedPath !== undefined &&
    normalizePath(prerenderedPath) === normalizePath(location.pathname)
  );
};

const root = document.getElementById('root');
if (root) {
  // Production has a page per locale: hydrate it. Development starts with an
  // empty root, a 404 page with the HTML of another URL: render it.
  if (isPrerenderedForLocation(root)) hydrate(() => <Router />, root);
  else {
    root.replaceChildren();
    render(() => <Router />, root);
  }
}
