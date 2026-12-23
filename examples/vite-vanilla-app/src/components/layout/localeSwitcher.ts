import { getLocaleName, getLocalizedUrl, localeMap } from 'intlayer';
import { useIntlayer, useLocale } from 'vanilla-intlayer';
import { switchLocale } from '../../router';
import { defineAction } from '../ui/dom';
import { html, type SafeHtml } from '../ui/html';
import { checkIcon, chevronDownIcon, globeIcon } from '../ui/icons';

const MENU_SELECTOR = '[data-locale-menu]';

/** Opens or closes the menu of the switcher. */
const setMenuOpen = (isOpen: boolean): void => {
  const menu = document.querySelector<HTMLElement>(MENU_SELECTOR);
  const toggle = document.querySelector<HTMLElement>('[data-locale-toggle]');

  if (!menu || !toggle) return;

  menu.hidden = !isOpen;
  toggle.setAttribute('aria-expanded', String(isOpen));
};

const TOGGLE_MENU_ACTION = defineAction('locale-switcher:toggle', () =>
  setMenuOpen(
    document.querySelector<HTMLElement>(MENU_SELECTOR)?.hidden === true
  )
);

/**
 * A plain click switches without a reload; a middle or modified click keeps
 * the browser behavior of the link (new tab).
 */
const SWITCH_LOCALE_ACTION = defineAction(
  'locale-switcher:switch',
  (link, event) => {
    const locale = useLocale().availableLocales.find(
      (availableLocale) => availableLocale === link.dataset.locale
    );
    const isPlainClick =
      event instanceof MouseEvent &&
      event.button === 0 &&
      !event.metaKey &&
      !event.ctrlKey &&
      !event.shiftKey &&
      !event.altKey;

    if (!locale || !isPlainClick) return;

    event.preventDefault();
    setMenuOpen(false);
    switchLocale(locale);
  }
);

/** Closes the menu on a click outside it and on Escape. Call once. */
export const closeLocaleMenuOnOutsideClick = (): void => {
  document.addEventListener('mousedown', (event) => {
    const switcher = document.querySelector('[data-locale-switcher]');

    if (event.target instanceof Node && !switcher?.contains(event.target)) {
      setMenuOpen(false);
    }
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setMenuOpen(false);
  });
};

/**
 * Lists the locales with `localeMap`, each named in its own language and in
 * the current one. Each entry is a link to the localized URL, so crawlers
 * follow it; a click switches the locale without a reload.
 */
export const localeSwitcher = (): SafeHtml => {
  const { header } = useIntlayer('showcase');
  const { locale: currentLocale } = useLocale();

  return html`<div data-locale-switcher class="relative">
    <button
      type="button"
      data-locale-toggle
      data-click="${TOGGLE_MENU_ACTION}"
      aria-expanded="false"
      aria-label="${header.localeSwitcherLabel}"
      class="group inline-flex h-8 cursor-pointer items-center gap-2 rounded-full border border-border px-3 text-sm transition-colors hover:bg-card-hover"
    >
      ${globeIcon({ className: 'text-neutral' })}
      ${getLocaleName(currentLocale)}
      ${chevronDownIcon({ className: 'text-neutral transition-transform duration-150 ease-out group-aria-expanded:rotate-180' })}
    </button>

    <ul
      data-locale-menu
      hidden
      class="absolute inset-e-0 z-50 mt-2 max-h-[calc(100dvh-5rem)] w-56 overflow-y-auto overscroll-contain rounded-xl border border-border bg-background p-1 shadow-[0_8px_24px_rgb(0_0_0/0.08)]"
    >
      ${localeMap(
        ({ locale }) =>
          html`<li>
            <a
              href="${getLocalizedUrl('/', locale)}"
              hreflang="${locale}"
              lang="${locale}"
              data-click="${SWITCH_LOCALE_ACTION}"
              data-locale="${locale}"
              ${locale === currentLocale ? html` aria-current="true"` : ''}
              aria-label="${header.localeSwitcherLabel.value} ${locale}"
              class="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-start transition-colors hover:bg-card-hover"
            >
              <span class="flex-1">
                <span class="block text-sm">${getLocaleName(locale)}</span>
                <span class="block text-xs text-neutral"
                  >${getLocaleName(locale, currentLocale)}</span
                >
              </span>
              <span class="font-mono text-xs text-neutral">${locale}</span>
              ${locale === currentLocale ? checkIcon({ className: 'text-accent' }) : ''}
            </a>
          </li>`
      )}
    </ul>
  </div>`;
};
