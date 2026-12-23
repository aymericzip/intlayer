import { TabSelector } from '@intlayer/design-system/tab-selector';
import { type FC, useState } from 'react';
import { LocaleKey } from '~/components/ProductLanding/layout';
import {
  BOOKING_TEXTS,
  NATIVE_NAMES,
  TARGET_LOCALES,
} from '~/components/TranslationLandingPage/bookingSample';

type TextKey = (typeof BOOKING_TEXTS)[number]['key'];

const LOCALES = ['en', ...TARGET_LOCALES] as const;

/** Texts of the sample, each with its translations. */
export const TranslationsVisual: FC = () => {
  const [selectedKey, setSelectedKey] = useState<TextKey>('dinnerForTwo');
  const selectedText =
    BOOKING_TEXTS.find(({ key }) => key === selectedKey) ?? BOOKING_TEXTS[0];

  return (
    <div className="flex flex-col gap-2 md:gap-4">
      <div dir="ltr" className="overflow-x-auto">
        <TabSelector
          aria-label="Intlayer TMS"
          selectedChoice={selectedKey}
          onTabClick={(key) => setSelectedKey(key as TextKey)}
          tabs={BOOKING_TEXTS.map(({ key }) => (
            <button
              key={key}
              type="button"
              className="max-w-36 shrink-0 cursor-pointer truncate px-2.5 py-1.5 font-mono text-xs"
            >
              {key}
            </button>
          ))}
        />
      </div>
      <ul className="divide-y divide-text/10">
        {LOCALES.map((locale) => (
          <li key={locale} className="flex items-center gap-3 py-2 md:py-3">
            <LocaleKey locale={locale} isActive={locale === 'en'} />
            <span
              lang={locale}
              dir="auto"
              title={NATIVE_NAMES[locale]}
              className="min-w-0 flex-1 truncate text-start text-sm text-foreground"
            >
              {selectedText.values[locale]}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};
