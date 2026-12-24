import { Button } from '@intlayer/design-system/button';
import { Input } from '@intlayer/design-system/input';
import { SwitchSelector } from '@intlayer/design-system/switch-selector';
import { getLocaleName } from 'intlayer';
import { Plus } from 'lucide-react';
import { type FC, useState } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { GuideBadge, GuideCard } from '../GuideCard';
import { Highlighted } from '../Highlighted';
import { SAMPLE_LOCALES } from '../samplePages';

/** Environment every project starts with. */
const DEFAULT_ENVIRONMENT = 'production';

/** Locales, application URL and environments of the project. */
export const ConfigurationPage: FC = () => {
  const { configuration: labels } = useIntlayer('studio-guide');
  const { locale } = useLocale();
  const [environments, setEnvironments] = useState<readonly string[]>([
    DEFAULT_ENVIRONMENT,
    'staging',
  ]);
  const [activeEnvironment, setActiveEnvironment] =
    useState(DEFAULT_ENVIRONMENT);
  const [draft, setDraft] = useState('');

  const addEnvironment = () => {
    const name = draft.trim().toLowerCase();
    if (name && !environments.includes(name)) {
      setEnvironments([...environments, name]);
    }
    setDraft('');
  };

  return (
    <>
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
              <GuideBadge>
                {getLocaleName(SAMPLE_LOCALES[0], locale)}
              </GuideBadge>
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
      <GuideCard title={labels.environments}>
        <Highlighted id="environments" className="flex flex-col gap-3">
          <SwitchSelector
            // The indicator is measured on the choices it was mounted with
            key={environments.join()}
            size="xs"
            aria-label={labels.environments.value}
            value={activeEnvironment}
            choices={environments.map((environment) => ({
              content:
                environment === DEFAULT_ENVIRONMENT
                  ? `${environment} (${labels.defaultBadge.value})`
                  : environment,
              value: environment,
            }))}
            onChange={(environment: string) =>
              setActiveEnvironment(environment)
            }
          />
          <form
            className="flex items-center gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              addEnvironment();
            }}
          >
            <Input
              size="sm"
              aria-label={labels.addEnvironment.value}
              placeholder={labels.environmentPlaceholder.value}
              value={draft}
              onChange={(event) => setDraft(event.currentTarget.value)}
            />
            <Button
              type="submit"
              label={labels.addEnvironment.value}
              Icon={Plus}
              color="text"
              size="sm"
            >
              {labels.createEnvironment}
            </Button>
          </form>
        </Highlighted>
      </GuideCard>
    </>
  );
};
