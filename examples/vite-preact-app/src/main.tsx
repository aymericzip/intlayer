import { hydrate, render } from 'preact';
import { LocationProvider } from 'preact-iso';
import { App } from './app';
import { ROUTED_LINK_PATTERN } from './features/flags/forcedFlags';
import './index.css';

const rootElement = document.getElementById('root');

const app = (
  <LocationProvider scope={ROUTED_LINK_PATTERN}>
    <App />
  </LocationProvider>
);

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

if (rootElement) {
  // The build pre-renders every locale: hydrate it. The dev server sends an
  // empty root, a 404 page the HTML of another URL: render it.
  if (isPrerenderedForLocation(rootElement)) hydrate(app, rootElement);
  else {
    rootElement.replaceChildren();
    render(app, rootElement);
  }
}
