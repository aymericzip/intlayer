import { clientEntry, Frame, type Handle, on } from 'remix/component';

type LocaleLoaderProps = {
  /** Localized URL of the fragment that reads the dictionary. */
  loadUrl: string;
  loadingLabel: string;
  locales: readonly { locale: string; label: string }[];
};

/**
 * One button per locale. A click points the `<Frame>` at the route that runs
 * `await getIntlayer('import-mode-dynamic', locale)` on the server.
 */
export const LocaleLoader = clientEntry(
  import.meta.url,
  function LocaleLoader(handle: Handle<LocaleLoaderProps>) {
    let loadedLocale: string | undefined;

    return () => {
      const { loadUrl, loadingLabel, locales } = handle.props;

      return (
        <div>
          <div class="flex flex-wrap gap-2">
            {locales.map(({ locale, label }) => (
              <button
                key={locale}
                type="button"
                data-locale={locale}
                aria-pressed={locale === loadedLocale}
                mix={on('click', () => {
                  loadedLocale = locale;
                  void handle.update();
                })}
                class="cursor-pointer rounded-lg border border-border px-3 py-1.5 text-xs transition-colors hover:bg-card-hover aria-pressed:border-accent"
              >
                {label}
              </button>
            ))}
          </div>
          {loadedLocale && (
            <Frame
              name="import-modes-load"
              src={`${loadUrl}?${new URLSearchParams({ locale: loadedLocale })}`}
              fallback={<p class="mt-3 text-sm text-neutral">{loadingLabel}</p>}
            />
          )}
        </div>
      );
    };
  }
);
