import { hydrate, mount } from 'svelte';
import Router from './Router.svelte';
import './index.css';

/** Head tags written by `<svelte:head>` in the pre-render. */
const PRERENDERED_HEAD_SELECTOR = [
  'title',
  'meta[name="description"]',
  'meta[name="robots"]',
  'meta[name^="twitter:"]',
  'meta[property^="og:"]',
  'link[rel="canonical"]',
  'link[rel="alternate"][hreflang]',
].join(',');

/** `/fr/`, `/fr.html` and `/fr/index.html` are the page `/fr`. */
const normalizePath = (path: string): string =>
  path.replace(/(\/index)?\.html$|\/$/, '') || '/';

/**
 * Whether the root holds the pre-render of the current URL. A static host
 * answers `/fr/nope` with `404.html` and `vite preview` with `index.html`:
 * that HTML is of another URL, so it is mounted again, not hydrated.
 */
const isPrerenderedForLocation = (element: HTMLElement): boolean => {
  const { prerenderedPath } = element.dataset;

  return (
    prerenderedPath !== undefined &&
    normalizePath(prerenderedPath) === normalizePath(location.pathname)
  );
};

const target = document.getElementById('root');
if (target) {
  const props = { pathname: normalizePath(location.pathname) };

  if (isPrerenderedForLocation(target)) hydrate(Router, { target, props });
  else {
    // The dev server sends an empty root; HTML of another URL is replaced,
    // its head tags too, or `<svelte:head>` would add a second set
    for (const element of document.head.querySelectorAll(
      PRERENDERED_HEAD_SELECTOR
    )) {
      element.remove();
    }
    target.replaceChildren();
    mount(Router, { target, props });
  }
}
