import { getLocaleName, localeMap } from 'intlayer';
import { useIntlayer } from 'solid-intlayer';
import {
  type Component,
  createEffect,
  createSignal,
  onCleanup,
} from 'solid-js';
import { cn } from '../ui/cn';
import { CheckIcon, ChevronDownIcon, GlobeIcon } from '../ui/icons';
import { useLocaleSwitch } from './useLocaleSwitch';

/**
 * Lists the locales with `localeMap`, each named in its own language and in
 * the current one. Choosing a locale navigates to its localized URL; the
 * route then hands the new locale to `IntlayerProvider`.
 */
export const LocaleSwitcher: Component = () => {
  const content = useIntlayer('showcase');
  const [isOpen, setIsOpen] = createSignal(false);
  const [container, setContainer] = createSignal<HTMLDivElement>();

  const { locale: currentLocale, setLocale } = useLocaleSwitch();

  // Close on a click outside or on Escape, only while open
  createEffect(() => {
    if (!isOpen()) return;

    const closeOnOutsideClick = (event: MouseEvent) => {
      if (!container()?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false);
    };

    document.addEventListener('mousedown', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);

    onCleanup(() => {
      document.removeEventListener('mousedown', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
    });
  });

  return (
    <div ref={setContainer} class="relative">
      <button
        type="button"
        aria-expanded={isOpen() ? 'true' : 'false'}
        aria-label={content.header.localeSwitcherLabel.value}
        onClick={() => setIsOpen(!isOpen())}
        class="inline-flex h-8 cursor-pointer items-center gap-2 rounded-full border border-border px-3 text-sm transition-colors hover:bg-card-hover"
      >
        <GlobeIcon class="text-neutral" />
        {getLocaleName(currentLocale())}
        <ChevronDownIcon
          class={cn(
            'text-neutral transition-transform duration-150 ease-out',
            isOpen() && 'rotate-180'
          )}
        />
      </button>

      {isOpen() && (
        <ul class="absolute inset-e-0 z-50 mt-2 max-h-[calc(100dvh-5rem)] w-56 overflow-y-auto overscroll-contain rounded-xl border border-border bg-background p-1 shadow-[0_8px_24px_rgb(0_0_0/0.08)]">
          {localeMap(({ locale }) => (
            <li>
              <button
                type="button"
                lang={locale}
                aria-current={locale === currentLocale() ? 'true' : undefined}
                aria-label={`${content.header.localeSwitcherLabel.value} ${locale}`}
                onClick={() => {
                  setLocale(locale);
                  setIsOpen(false);
                }}
                class="flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-start transition-colors hover:bg-card-hover"
              >
                <span class="flex-1">
                  <span class="block text-sm">{getLocaleName(locale)}</span>
                  <span class="block text-xs text-neutral">
                    {getLocaleName(locale, currentLocale())}
                  </span>
                </span>
                <span class="font-mono text-xs text-neutral">{locale}</span>
                {locale === currentLocale() && (
                  <CheckIcon class="text-accent" />
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
