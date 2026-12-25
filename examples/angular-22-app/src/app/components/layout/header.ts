import { ChangeDetectionStrategy, Component, computed } from '@angular/core';
import {
  IntlayerNodeComponent,
  useIntlayer,
  useLocale,
} from 'angular-intlayer';
import { getLocalizedUrl } from 'intlayer';
import { AngularMark, Icon, IntlayerMark } from '../ui/icon';
import { LocaleSwitcher } from './localeSwitcher';
import { ThemeToggle } from './themeToggle';

/** Documentation of Intlayer with Angular, on intlayer.org. */
export const ANGULAR_DOCS_URL = 'https://intlayer.org/doc/environment/angular';

/** Sticky bar with the logo, the framework, the docs, the locale and the theme. */
@Component({
  selector: 'app-header',
  imports: [
    AngularMark,
    Icon,
    IntlayerMark,
    IntlayerNodeComponent,
    LocaleSwitcher,
    ThemeToggle,
  ],
  template: `
    <div class="mx-auto flex h-14 max-w-7xl items-center gap-2 px-4 sm:px-6">
      <a href="#top" class="flex items-center gap-2">
        <svg appIntlayerMark></svg>
        <span class="text-lg font-semibold">Intlayer</span>
      </a>
      <span aria-hidden="true" class="ms-1 text-neutral/50">/</span>
      <span class="flex items-center gap-1.5 text-sm text-neutral">
        <svg appAngularMark class="text-accent"></svg>
        <span class="sr-only sm:not-sr-only">Angular</span>
      </span>

      <div class="ms-auto flex items-center gap-2">
        <a
          [href]="docsUrl()"
          target="_blank"
          rel="noopener"
          class="hidden h-8 items-center gap-1 rounded-full px-3 text-sm text-neutral transition-colors hover:bg-card-hover hover:text-foreground sm:inline-flex"
        >
          <intlayer-node [node]="content().header.documentation" />
          <svg appIcon="arrowUpRight" [size]="14"></svg>
        </a>
        <app-locale-switcher />
        <app-theme-toggle />
      </div>
    </div>
  `,
  host: {
    class: 'sticky top-0 z-40 block border-b border-border bg-background',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Header {
  protected readonly content = useIntlayer('showcase');
  private readonly locale = useLocale().locale;

  protected readonly docsUrl = computed(() =>
    getLocalizedUrl(ANGULAR_DOCS_URL, this.locale())
  );
}
