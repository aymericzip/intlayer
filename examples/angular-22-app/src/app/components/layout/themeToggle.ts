import { ChangeDetectionStrategy, Component } from '@angular/core';
import { useIntlayer } from 'angular-intlayer';
import { injectBrowserValue } from '../ui/browserValue';
import { Icon } from '../ui/icon';

type Theme = 'light' | 'dark';

const THEME_STORAGE_KEY = 'theme';

/** Theme set by the inline script of `index.html` before the first paint. */
const readTheme = (): Theme =>
  document.documentElement.dataset['theme'] === 'light' ? 'light' : 'dark';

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
  document.documentElement.dataset['theme'] = theme;
  localStorage.setItem(THEME_STORAGE_KEY, theme);
};

/** Switches the `data-theme` attribute of `<html>` and remembers it. */
@Component({
  selector: 'app-theme-toggle',
  imports: [Icon],
  template: `
    <button
      type="button"
      [attr.aria-label]="content().header.themeToggleLabel.value"
      [title]="content().header.themeToggleLabel.value"
      (click)="toggleTheme()"
      class="grid size-8 cursor-pointer place-items-center rounded-full border border-border text-neutral transition-colors hover:bg-card-hover hover:text-foreground"
    >
      <svg [appIcon]="theme() === 'dark' ? 'sun' : 'moon'"></svg>
    </button>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ThemeToggle {
  protected readonly content = useIntlayer('showcase');
  // The pre-rendered HTML has no theme: the icon follows it after hydration
  protected readonly theme = injectBrowserValue<Theme>(
    readTheme,
    'dark',
    subscribeToTheme
  );

  protected toggleTheme = () =>
    applyTheme(this.theme() === 'dark' ? 'light' : 'dark');
}
