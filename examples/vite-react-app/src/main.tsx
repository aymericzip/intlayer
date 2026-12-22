import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { App } from './App';
import './index.css';

const rootElement = document.getElementById('root');

const app = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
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
  if (isPrerenderedForLocation(rootElement)) hydrateRoot(rootElement, app);
  else createRoot(rootElement).render(app);
}
