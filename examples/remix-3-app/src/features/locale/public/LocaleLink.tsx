import { clientEntry, type Handle, on } from 'remix/component';
import { storeLocaleCookies } from '../../../components/layout/public/storeLocaleCookies';
import { cn } from '../../../components/ui/public/cn';

type LocaleLinkProps = {
  locale: string;
  /** Name of the locale in itself: `Français`. */
  name: string;
  /** The current page in that locale. */
  href: string;
  /** Locale cookies, stored on click. */
  cookies: readonly string[];
  isCurrent: boolean;
};

/**
 * Link to the current page in another locale. The click stores the locale
 * cookie, then Remix navigates: the server renders the page in that locale.
 */
export const LocaleLink = clientEntry(
  import.meta.url,
  function LocaleLink(handle: Handle<LocaleLinkProps>) {
    return () => {
      const { locale, name, href, cookies, isCurrent } = handle.props;

      return (
        <a
          href={href}
          hreflang={locale}
          lang={locale}
          aria-current={isCurrent ? 'true' : undefined}
          // Keeps the scroll position of the page
          data-rmx-reset-scroll="manual"
          mix={on('click', () => storeLocaleCookies(cookies))}
          class={cn(
            'rounded-lg border px-3 py-2 text-start transition-colors',
            isCurrent
              ? 'border-accent bg-accent/10'
              : 'border-border hover:bg-card-hover'
          )}
        >
          <span class="block font-mono text-xs text-neutral">{locale}</span>
          <span class="block truncate text-sm">{name}</span>
        </a>
      );
    };
  }
);
