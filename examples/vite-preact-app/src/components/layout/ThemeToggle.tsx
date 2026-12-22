import type { FunctionComponent } from 'preact';
import { useIntlayer } from 'preact-intlayer';
import { MoonIcon, SunIcon } from '../ui/icons';
import { useBrowserValue } from '../ui/useBrowserValue';

type Theme = 'light' | 'dark';

const THEME_STORAGE_KEY = 'theme';

/** Theme set by the inline script of `index.html` before the first paint. */
const readTheme = (): Theme =>
  document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';

/** Follows changes of `data-theme` on `<html>`. */
const subscribeToTheme = (onChange: () => void) => {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });

  return () => observer.disconnect();
};

const applyTheme = (theme: Theme) => {
  document.documentElement.dataset.theme = theme;
  localStorage.setItem(THEME_STORAGE_KEY, theme);
};

/** Switches the `data-theme` attribute of `<html>` and remembers it. */
export const ThemeToggle: FunctionComponent = () => {
  const { header } = useIntlayer('showcase');
  // The pre-rendered HTML has no theme: the icon follows it after hydration
  const theme = useBrowserValue(readTheme, 'dark', subscribeToTheme);

  return (
    <button
      type="button"
      aria-label={header.themeToggleLabel.value}
      title={header.themeToggleLabel.value}
      onClick={() => applyTheme(theme === 'dark' ? 'light' : 'dark')}
      className="grid size-8 cursor-pointer place-items-center rounded-full border border-border text-neutral transition-colors hover:bg-card-hover hover:text-foreground"
    >
      {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
    </button>
  );
};
