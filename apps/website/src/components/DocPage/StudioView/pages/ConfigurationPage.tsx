import { SettingsDetail, SettingsHeader } from '@intlayer/design-system/studio';
import { Tag } from '@intlayer/design-system/tag';
import { getLocaleName } from 'intlayer';
import type { FC, PropsWithChildren, ReactNode } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { Highlighted } from '../Highlighted';
import { SAMPLE_APPLICATION_URL, SAMPLE_LOCALES } from '../samplePages';

const ConfigurationSection: FC<PropsWithChildren<{ title: ReactNode }>> = ({
  title,
  children,
}) => (
  <section className="flex flex-col gap-3">
    <h4 className="text-sm font-medium text-text">{title}</h4>
    <dl className="divide-y divide-neutral/20 border-t border-neutral/20">
      {children}
    </dl>
  </section>
);

/** Locales and application URL of the project. */
export const ConfigurationPage: FC = () => {
  const { configuration: labels } = useIntlayer('studio-guide');
  const { locale } = useLocale();

  return (
    <div className="flex w-full flex-col gap-8">
      <SettingsHeader title={labels.title} />
      <Highlighted id="locales">
        <ConfigurationSection title={labels.internationalization}>
          <SettingsDetail label={labels.defaultLocale}>
            {getLocaleName(SAMPLE_LOCALES[0], locale)}
          </SettingsDetail>
          <SettingsDetail label={labels.availableLocales}>
            <ul className="flex flex-wrap gap-1.5">
              {SAMPLE_LOCALES.map((sampleLocale) => (
                <li key={sampleLocale}>
                  <Tag size="xs" roundedSize="full">
                    {getLocaleName(sampleLocale, locale)}
                  </Tag>
                </li>
              ))}
            </ul>
          </SettingsDetail>
        </ConfigurationSection>
      </Highlighted>
      <ConfigurationSection title={labels.authentication}>
        <SettingsDetail label={labels.applicationURL}>
          <bdi dir="ltr">{SAMPLE_APPLICATION_URL}</bdi>
        </SettingsDetail>
      </ConfigurationSection>
      <p className="text-sm text-neutral">{labels.updateMessage}</p>
    </div>
  );
};
