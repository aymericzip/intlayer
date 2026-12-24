import { getLocaleName } from 'intlayer';
import type { FC } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { GuideBadge, GuideCard } from '../GuideCard';
import { Highlighted } from '../Highlighted';
import { SAMPLE_LOCALES } from '../samplePages';

/** Locales and application URL of the project. */
export const ConfigurationPage: FC = () => {
  const { configuration: labels } = useIntlayer('studio-guide');
  const { locale } = useLocale();

  return (
    <GuideCard title={labels.title} description={labels.updateMessage}>
      <Highlighted id="locales" className="flex flex-wrap gap-x-8 gap-y-3">
        <span className="flex flex-col gap-2 text-xs font-medium">
          {labels.availableLocales}
          <span className="flex flex-wrap gap-1.5">
            {SAMPLE_LOCALES.map((sampleLocale) => (
              <GuideBadge key={sampleLocale}>
                {getLocaleName(sampleLocale, locale)}
              </GuideBadge>
            ))}
          </span>
        </span>
        <span className="flex flex-col gap-2 text-xs font-medium">
          {labels.defaultLocale}
          <span className="flex">
            <GuideBadge>{getLocaleName(SAMPLE_LOCALES[0], locale)}</GuideBadge>
          </span>
        </span>
        <span className="flex flex-col gap-2 text-xs font-medium">
          {labels.applicationURL}
          <span className="flex" dir="ltr">
            <GuideBadge>https://storefront.acme.com</GuideBadge>
          </span>
        </span>
      </Highlighted>
    </GuideCard>
  );
};
