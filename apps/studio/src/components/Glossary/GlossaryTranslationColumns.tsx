import { FormInput } from '@intlayer/design-system/form';
import { Lock } from '@intlayer/design-system/icons';
import { ScrollFade } from '@intlayer/design-system/scroll-fade';
import type { Locale } from '@intlayer/types/allLocales';
import { getLocaleName } from 'intlayer';
import type { FC } from 'react';
import { useLocale } from 'react-intlayer';

type GlossaryTranslationColumnsProps = {
  locales: readonly string[];
  /** Languages the member cannot write, shown last. */
  lockedLocales: readonly string[];
};

/**
 * Translations of a term, one column per language, as in the grid of a
 * dictionary. The columns scroll sideways.
 */
export const GlossaryTranslationColumns: FC<
  GlossaryTranslationColumnsProps
> = ({ locales, lockedLocales }) => {
  const { locale: interfaceLocale } = useLocale();
  const isLocked = (locale: string) => lockedLocales.includes(locale);
  const orderedLocales = [
    ...locales.filter((locale) => !isLocked(locale)),
    ...locales.filter(isLocked),
  ];

  if (orderedLocales.length === 0) return null;

  return (
    <ScrollFade
      orientation="horizontal"
      className="w-full rounded-xl border border-neutral/20"
    >
      <div className="flex w-full min-w-max divide-x divide-neutral/20">
        {orderedLocales.map((locale) => (
          <FormInput
            key={locale}
            name={`translations.${locale}`}
            label={
              <span className="flex items-center gap-1.5 text-xs">
                <span className="font-mono font-semibold" dir="ltr">
                  {locale.toUpperCase()}
                </span>
                <span className="truncate font-normal text-neutral">
                  {getLocaleName(locale as Locale, interfaceLocale)}
                </span>
                {isLocked(locale) && (
                  <Lock className="size-3 shrink-0 text-neutral" aria-hidden />
                )}
              </span>
            }
            layoutClassName="min-w-56 flex-1 p-3"
            disabled={isLocked(locale)}
            lang={locale}
            dir="auto"
          />
        ))}
      </div>
    </ScrollFade>
  );
};
