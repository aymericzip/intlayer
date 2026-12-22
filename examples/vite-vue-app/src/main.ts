import { createWebHistory } from 'vue-router';
import { createShowcaseApp } from './createApp';
import './index.css';

/** `/fr/`, `/fr.html` and `/fr/index.html` are the page `/fr`. */
const normalizePath = (path: string): string =>
  path.replace(/(\/index)?\.html$|\/$/, '') || '/';

/**
 * Whether the root holds the pre-render of the current URL. A static host
 * answers `/fr/nope` with `404.html` and `vite preview` with `index.html`:
 * that HTML is of another URL, so it is rendered again, not hydrated.
 */
const isPrerenderedForLocation = (element: HTMLElement | null): boolean => {
  const prerenderedPath = element?.dataset.prerenderedPath;

  return (
    prerenderedPath !== undefined &&
    normalizePath(prerenderedPath) === normalizePath(location.pathname)
  );
};

// The build pre-renders every locale: hydrate it. The dev server sends an
// empty root, a 404 page the HTML of another URL: render it.
const { app, router } = createShowcaseApp(
  createWebHistory(),
  isPrerenderedForLocation(document.getElementById('root'))
);

void router.isReady().then(() => app.mount('#root'));
