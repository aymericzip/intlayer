import { clientEntry, type Handle, on, ref } from 'remix/component';
import { cn } from '../../ui/public/cn';
import { CheckIcon, ChevronDownIcon, GlobeIcon } from '../../ui/public/icons';
import { storeLocaleCookies } from './storeLocaleCookies';

/** One locale of the menu, with its URL computed on the server. */
export type LocaleOption = {
  locale: string;
  /** Name of the locale in itself: `Français`. */
  ownName: string;
  /** Name of the locale in the current one. */
  localizedName: string;
  /** The current page in that locale, query string included. */
  href: string;
  /** Locale cookies stored on click, so `/` is not sent back to the old locale. */
  cookies: readonly string[];
};

type LocaleSwitcherProps = {
  label: string;
  currentLocale: string;
  locales: readonly LocaleOption[];
};

/**
 * Lists the locales as plain links: choosing one stores the locale cookie,
 * then a client navigation to the localized URL, which the server renders in
 * the new locale. The scroll position and the `#section` stay.
 */
export const LocaleSwitcher = clientEntry(
  import.meta.url,
  function LocaleSwitcher(handle: Handle<LocaleSwitcherProps>) {
    let isOpen = false;
    let container: HTMLElement | undefined;

    const setOpen = (nextIsOpen: boolean) => {
      isOpen = nextIsOpen;
      void handle.update();
    };

    // Closes on a click outside and on Escape. Browser only: queued tasks
    // never run on the server.
    handle.queueTask(() => {
      document.addEventListener(
        'mousedown',
        (event) => {
          if (isOpen && !container?.contains(event.target as Node)) {
            setOpen(false);
          }
        },
        { signal: handle.signal }
      );
      document.addEventListener(
        'keydown',
        (event) => {
          if (isOpen && event.key === 'Escape') setOpen(false);
        },
        { signal: handle.signal }
      );
    });

    return () => {
      const { label, currentLocale, locales } = handle.props;
      const currentOption = locales.find(
        (option) => option.locale === currentLocale
      );

      return (
        <div
          class="relative"
          mix={ref((element) => {
            container = element;
          })}
        >
          <button
            type="button"
            aria-expanded={isOpen}
            aria-label={label}
            mix={on('click', () => setOpen(!isOpen))}
            class="inline-flex h-8 cursor-pointer items-center gap-2 rounded-full border border-border px-3 text-sm transition-colors hover:bg-card-hover"
          >
            <GlobeIcon class="text-neutral" />
            {currentOption?.ownName}
            <ChevronDownIcon
              class={cn(
                'text-neutral transition-transform duration-150 ease-out',
                isOpen && 'rotate-180'
              )}
            />
          </button>

          <ul
            hidden={!isOpen}
            class="absolute inset-e-0 z-50 mt-2 max-h-[calc(100dvh-5rem)] w-56 overflow-y-auto overscroll-contain rounded-xl border border-border bg-background p-1 shadow-[0_8px_24px_rgb(0_0_0/0.08)]"
          >
            {locales.map((option) => (
              <li key={option.locale}>
                <a
                  href={option.href}
                  hreflang={option.locale}
                  lang={option.locale}
                  aria-current={
                    option.locale === currentLocale ? 'true' : undefined
                  }
                  // Keeps the scroll position of the page
                  data-rmx-reset-scroll="manual"
                  mix={on('click', (event) => {
                    storeLocaleCookies(option.cookies);
                    // The server does not see the `#section`: keep it
                    event.currentTarget.href = `${option.href}${window.location.hash}`;
                    setOpen(false);
                  })}
                  class="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-start transition-colors hover:bg-card-hover"
                >
                  <span class="flex-1">
                    <span class="block text-sm">{option.ownName}</span>
                    <span class="block text-xs text-neutral">
                      {option.localizedName}
                    </span>
                  </span>
                  <span class="font-mono text-xs text-neutral">
                    {option.locale}
                  </span>
                  {option.locale === currentLocale && (
                    <CheckIcon class="text-accent" />
                  )}
                </a>
              </li>
            ))}
          </ul>
        </div>
      );
    };
  }
);
