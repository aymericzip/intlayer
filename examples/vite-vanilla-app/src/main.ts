import './index.css';
import { getIntlayerClient, installIntlayer } from 'vanilla-intlayer';
import { cardIds, mountPage } from './app';
import { applyHead } from './components/layout/head';
import { closeLocaleMenuOnOutsideClick } from './components/layout/localeSwitcher';
import { followActiveCard } from './components/layout/tableOfContents';
import { highlightCodeBlocks } from './components/ui/codeBlock';
import {
  listenToActions,
  onRender,
  refreshChangedRegions,
  renderInto,
} from './components/ui/dom';
import { isInsideEditor } from './features/editor/editorDemo';
import { followHistoryLocale, getUrlLocale, normalizePath } from './router';
import { getViewHead, isNotFoundView, renderView } from './view';

/**
 * Browser entry. The build pre-renders the page of each locale, so on load
 * the markup is already there: this script attaches behavior to it instead of
 * rendering it again (no flash, no layout shift). The page renders in the
 * browser only in dev, inside the visual editor, and after a locale switch.
 */

const root = document.getElementById('root');

if (!root) throw new Error('index.html has no #root element');

// The URL names the locale: `/fr` → `fr`
const intlayerClient = installIntlayer({
  locale: getUrlLocale(window.location.pathname),
});

type ScrollAnchor = { sectionId: string; top: number };

/**
 * Section the visitor reads: the first one below the sticky header, and its
 * offset in the viewport.
 */
const getScrollAnchor = (): ScrollAnchor | undefined => {
  const readingLine =
    document.querySelector('header')?.getBoundingClientRect().bottom ?? 0;
  const section = [...root.querySelectorAll('section[id]')].find(
    (element) => element.getBoundingClientRect().bottom > readingLine + 1
  );

  return section
    ? { sectionId: section.id, top: section.getBoundingClientRect().top }
    : undefined;
};

/** Scrolls so the anchored section is back at its offset. */
const restoreScrollAnchor = ({ sectionId, top }: ScrollAnchor): void => {
  const section = document.getElementById(sectionId);

  if (section) {
    window.scrollBy({
      top: section.getBoundingClientRect().top - top,
      behavior: 'instant',
    });
  }
};

/**
 * Anchor kept while the new locale settles: regions that load afterwards
 * (dynamic dictionaries, requests) change heights above the section.
 */
let settlingScrollAnchor: ScrollAnchor | undefined;
let settlingTimer: ReturnType<typeof setTimeout> | undefined;

const releaseScrollAnchor = (): void => {
  settlingScrollAnchor = undefined;
  clearTimeout(settlingTimer);
};

// The visitor scrolls on their own: stop holding the section in place
for (const eventType of ['wheel', 'touchstart', 'keydown'] as const) {
  window.addEventListener(eventType, releaseScrollAnchor, { passive: true });
}

/** Runs after each render: code highlighting, table of contents, cards. */
const mount = (): void => {
  highlightCodeBlocks(root);
  // The 404 page has no cards
  if (isNotFoundView()) return;
  followActiveCard(cardIds);
  mountPage();
};

/**
 * Renders the page in the current locale. The section the visitor reads stays
 * at the same place on screen, even when the new texts change its height.
 */
const render = (): void => {
  const scrollAnchor = getScrollAnchor();

  renderInto(root, renderView());
  applyHead(getViewHead(intlayerClient.locale));
  mount();

  if (!scrollAnchor) return;

  restoreScrollAnchor(scrollAnchor);
  settlingScrollAnchor = scrollAnchor;
  clearTimeout(settlingTimer);
  settlingTimer = setTimeout(releaseScrollAnchor, 2000);
};

onRender((element) => {
  // Code blocks of a region rendered again are highlighted too
  highlightCodeBlocks(element);

  if (settlingScrollAnchor) restoreScrollAnchor(settlingScrollAnchor);
});
listenToActions(root);
closeLocaleMenuOnOutsideClick();
followHistoryLocale();

/**
 * Whether the root holds the pre-render of the current URL. A static host
 * answers `/fr/nope` with `404.html` and `vite preview` with `index.html`:
 * that HTML is of another URL, so the page renders again.
 */
const isPrerenderedForLocation = (element: HTMLElement): boolean => {
  const { prerenderedPath } = element.dataset;

  return (
    prerenderedPath !== undefined &&
    normalizePath(prerenderedPath) === normalizePath(window.location.pathname)
  );
};

if (!isPrerenderedForLocation(root) || isInsideEditor()) {
  // Dev server, editor or HTML of another URL: no markup to attach to
  render();
} else {
  mount();
}

/**
 * A locale switch (`setLocale`) renders the page in the new locale, once its
 * dictionaries are loaded. The client also notifies when a dynamic dictionary
 * loads or the variant changes: only the regions that read them render again.
 */
let renderedLocale = intlayerClient.locale;

getIntlayerClient().subscribe((locale) => {
  if (locale === renderedLocale) {
    refreshChangedRegions();
    return;
  }

  renderedLocale = locale;
  render();
});
