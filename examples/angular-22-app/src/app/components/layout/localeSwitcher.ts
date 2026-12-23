import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  signal,
} from '@angular/core';
import { useIntlayer } from 'angular-intlayer';
import { getLocaleName, type LocalesValues, localeMap } from 'intlayer';
import { Icon } from '../ui/icon';
import { injectLocaleSwitch } from './localeSwitch';

/**
 * Lists the locales with `localeMap`, each named in its own language and in
 * the current one. Choosing a locale navigates to its localized URL; the
 * route then hands the new locale to the page.
 */
@Component({
  selector: 'app-locale-switcher',
  imports: [Icon],
  template: `
    <button
      type="button"
      [attr.aria-expanded]="isOpen()"
      [attr.aria-label]="content().header.localeSwitcherLabel.value"
      (click)="isOpen.set(!isOpen())"
      class="inline-flex h-8 cursor-pointer items-center gap-2 rounded-full border border-border px-3 text-sm transition-colors hover:bg-card-hover"
    >
      <svg appIcon="globe" class="text-neutral"></svg>
      {{ getLocaleName(locale()) }}
      <svg
        appIcon="chevronDown"
        class="text-neutral transition-transform duration-150 ease-out"
        [class.rotate-180]="isOpen()"
      ></svg>
    </button>

    @if (isOpen()) {
      <ul
        class="absolute inset-e-0 z-50 mt-2 max-h-[calc(100dvh-5rem)] w-56 overflow-y-auto overscroll-contain rounded-xl border border-border bg-background p-1 shadow-[0_8px_24px_rgb(0_0_0/0.08)]"
      >
        @for (itemLocale of locales; track itemLocale) {
          <li>
            <button
              type="button"
              [attr.lang]="itemLocale"
              [attr.aria-current]="itemLocale === locale() ? 'true' : null"
              [attr.aria-label]="
                content().header.localeSwitcherLabel.value + ' ' + itemLocale
              "
              (click)="selectLocale(itemLocale)"
              class="flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-start transition-colors hover:bg-card-hover"
            >
              <span class="flex-1">
                <span class="block text-sm">{{
                  getLocaleName(itemLocale)
                }}</span>
                <span class="block text-xs text-neutral">
                  {{ getLocaleName(itemLocale, locale()) }}
                </span>
              </span>
              <span class="font-mono text-xs text-neutral">{{
                itemLocale
              }}</span>
              @if (itemLocale === locale()) {
                <svg appIcon="check" class="text-accent"></svg>
              }
            </button>
          </li>
        }
      </ul>
    }
  `,
  host: {
    class: 'relative',
    '(document:mousedown)': 'closeOnOutsideClick($event)',
    '(document:keydown.escape)': 'isOpen.set(false)',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LocaleSwitcher {
  protected readonly content = useIntlayer('showcase');
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly localeSwitch = injectLocaleSwitch();

  protected readonly locale = this.localeSwitch.locale;
  protected readonly locales = localeMap(({ locale }) => locale);
  protected readonly isOpen = signal(false);
  protected readonly getLocaleName = getLocaleName;

  protected selectLocale = (locale: LocalesValues) => {
    this.localeSwitch.setLocale(locale);
    this.isOpen.set(false);
  };

  protected closeOnOutsideClick = (event: MouseEvent) => {
    if (!this.element.nativeElement.contains(event.target as Node)) {
      this.isOpen.set(false);
    }
  };
}
