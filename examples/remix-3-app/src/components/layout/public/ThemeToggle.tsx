import { clientEntry, type Handle, on } from 'remix/component';
import { MoonIcon, SunIcon } from '../../ui/public/icons';

type Theme = 'light' | 'dark';

const THEME_STORAGE_KEY = 'theme';

/** Theme set by the inline script of the document before the first paint. */
const readTheme = (): Theme =>
  document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';

/** Switches the `data-theme` attribute of `<html>` and remembers it. */
export const ThemeToggle = clientEntry(
  import.meta.url,
  function ThemeToggle(handle: Handle<{ label: string }>) {
    // The server does not know the theme: the icon follows it once hydrated
    let theme: Theme = 'dark';

    handle.queueTask(() => {
      theme = readTheme();
      void handle.update();
    });

    const toggleTheme = () => {
      theme = theme === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = theme;
      localStorage.setItem(THEME_STORAGE_KEY, theme);
      void handle.update();
    };

    return () => (
      <button
        type="button"
        aria-label={handle.props.label}
        title={handle.props.label}
        mix={on('click', toggleTheme)}
        class="grid size-8 cursor-pointer place-items-center rounded-full border border-border text-neutral transition-colors hover:bg-card-hover hover:text-foreground"
      >
        {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
      </button>
    );
  }
);
