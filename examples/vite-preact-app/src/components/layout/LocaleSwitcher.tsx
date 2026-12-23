import { getLocaleName, localeMap } from 'intlayer';
import type { FunctionComponent } from 'preact';
import { useIntlayer } from 'preact-intlayer';
import { useEffect, useRef, useState } from 'preact/hooks';
import { cn } from '../ui/cn';
import { CheckIcon, ChevronDownIcon, GlobeIcon } from '../ui/icons';
import { useLocaleSwitch } from './useLocaleSwitch';

/**
 * Lists the locales with `localeMap`, each named in its own language and in
 * the current one. Choosing a locale navigates to its localized URL; the
 * route then hands the new locale to `IntlayerProvider`.
 */
export const LocaleSwitcher: FunctionComponent = () => {
  const { header } = useIntlayer('showcase');
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const { locale: currentLocale, setLocale } = useLocaleSwitch();

  useEffect(() => {
    if (!isOpen) return;

    const closeOnOutsideClick = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false);
    };

    document.addEventListener('mousedown', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);

    return () => {
      document.removeEventListener('mousedown', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [isOpen]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-label={header.localeSwitcherLabel.value}
        onClick={() => setIsOpen(!isOpen)}
        className="inline-flex h-8 cursor-pointer items-center gap-2 rounded-full border border-border px-3 text-sm transition-colors hover:bg-card-hover"
      >
        <GlobeIcon className="text-neutral" />
        {getLocaleName(currentLocale)}
        <ChevronDownIcon
          className={cn(
            'text-neutral transition-transform duration-150 ease-out',
            isOpen && 'rotate-180'
          )}
        />
      </button>

      {isOpen && (
        <ul className="absolute inset-e-0 z-50 mt-2 max-h-[calc(100dvh-5rem)] w-56 overflow-y-auto overscroll-contain rounded-xl border border-border bg-background p-1 shadow-[0_8px_24px_rgb(0_0_0/0.08)]">
          {localeMap(({ locale }) => (
            <li key={locale}>
              <button
                type="button"
                lang={locale}
                aria-current={locale === currentLocale ? 'true' : undefined}
                aria-label={`${header.localeSwitcherLabel.value} ${locale}`}
                onClick={() => {
                  setLocale(locale);
                  setIsOpen(false);
                }}
                className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-start transition-colors hover:bg-card-hover"
              >
                <span className="flex-1">
                  <span className="block text-sm">{getLocaleName(locale)}</span>
                  <span className="block text-xs text-neutral">
                    {getLocaleName(locale, currentLocale)}
                  </span>
                </span>
                <span className="font-mono text-xs text-neutral">{locale}</span>
                {locale === currentLocale && (
                  <CheckIcon className="text-accent" />
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
