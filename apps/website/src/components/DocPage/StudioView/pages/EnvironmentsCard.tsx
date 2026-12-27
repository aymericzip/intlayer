import { Button } from '@intlayer/design-system/button';
import { Plus } from '@intlayer/design-system/icons';
import { Input } from '@intlayer/design-system/input';
import { SwitchSelector } from '@intlayer/design-system/switch-selector';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { GuideCard } from '../GuideCard';
import { Highlighted } from '../Highlighted';

/** Environment every project starts with. */
const DEFAULT_ENVIRONMENT = 'production';

/** Environments of the project, under its details. */
export const EnvironmentsCard: FC = () => {
  const { configuration: labels } = useIntlayer('studio-guide');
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
          onChange={(environment: string) => setActiveEnvironment(environment)}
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
  );
};
