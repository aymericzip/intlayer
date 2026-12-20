import { useLocation } from '@tanstack/solid-router';
import { getLocaleName, getPathWithoutLocale } from 'intlayer';
import { useIntlayer, useLocale } from 'solid-intlayer';
import { For } from 'solid-js';
import { Link } from './LocalizedLink';

/**
 * Whether a click opens the link elsewhere (new tab/window, download)
 * instead of navigating the current tab.
 */
const isModifiedClick = (event: MouseEvent): boolean =>
  event.metaKey || event.altKey || event.ctrlKey || event.shiftKey;

export const LocaleSwitcher = () => {
  const content = useIntlayer('locale-switcher');
  const location = useLocation();

  const { availableLocales, locale, setLocale } = useLocale();

  const pathWithoutLocale = () => getPathWithoutLocale(location().pathname);

  return (
    <div class="flex flex-row gap-2">
      <For each={availableLocales}>
        {(localeEl) => (
          <h2 class="m-0 shrink-0 text-base font-semibold tracking-tight">
            <Link
              aria-current={localeEl === locale() ? 'page' : undefined}
              aria-label={
                content.localeSwitcherLabel({
                  language: getLocaleName(localeEl),
                }).value
              }
              onClick={(event) => {
                // Modified clicks open a new tab: keep this tab's locale
                if (isModifiedClick(event)) return;

                setLocale(localeEl);
              }}
              locale={localeEl}
              to={pathWithoutLocale()}
              class="brand-pill"
              activeProps={{
                class: 'brand-pill opacity-50 pointer-events-none',
              }}
            >
              {getLocaleName(localeEl)}
            </Link>
          </h2>
        )}
      </For>
    </div>
  );
};
