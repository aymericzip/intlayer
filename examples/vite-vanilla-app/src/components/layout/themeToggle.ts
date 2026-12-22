import { useIntlayer } from 'vanilla-intlayer';
import { defineAction } from '../ui/dom';
import { html, type SafeHtml } from '../ui/html';
import { moonIcon, sunIcon } from '../ui/icons';

type Theme = 'light' | 'dark';

const THEME_STORAGE_KEY = 'theme';

/** Switches the `data-theme` attribute of `<html>` and remembers it. */
const TOGGLE_THEME_ACTION = defineAction('theme:toggle', () => {
  const nextTheme: Theme =
    document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';

  document.documentElement.dataset.theme = nextTheme;
  localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
});

/**
 * The inline script of `index.html` sets the theme before the first paint.
 * Both icons are in the HTML and CSS shows the one of the theme, so the
 * pre-rendered button is right without JavaScript.
 */
export const themeToggle = (): SafeHtml => {
  const { header } = useIntlayer('showcase');

  return html`<button
    type="button"
    data-click="${TOGGLE_THEME_ACTION}"
    aria-label="${header.themeToggleLabel}"
    title="${header.themeToggleLabel}"
    class="grid size-8 cursor-pointer place-items-center rounded-full border border-border text-neutral transition-colors hover:bg-card-hover hover:text-foreground"
  >
    ${sunIcon({ className: 'hidden dark:block' })}
    ${moonIcon({ className: 'dark:hidden' })}
  </button>`;
};
