import { Button } from '@intlayer/design-system/button';
import { Plus, Trash2 } from '@intlayer/design-system/icons';
import { Input, Radio } from '@intlayer/design-system/input';
import {
  SettingsCard,
  SettingsHeader,
  SettingsRows,
} from '@intlayer/design-system/studio';
import { Tag } from '@intlayer/design-system/tag';
import { type FC, useId, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { Highlighted } from '../Highlighted';

/** Environment every project starts with. */
const DEFAULT_ENVIRONMENT = 'production';

/** Environments of the project, under its details. */
export const EnvironmentsCard: FC = () => {
  const { configuration: labels, dictionaries } = useIntlayer('studio-guide');
  const radioGroupName = useId();
  const [environments, setEnvironments] = useState<readonly string[]>([
    DEFAULT_ENVIRONMENT,
    'staging',
  ]);
  const [activeEnvironment, setActiveEnvironment] =
    useState(DEFAULT_ENVIRONMENT);
  const [isAdding, setIsAdding] = useState(false);
  const [draft, setDraft] = useState('');

  const addEnvironment = () => {
    const name = draft.trim().toLowerCase().replace(/\s+/g, '_');
    if (name && !environments.includes(name)) {
      setEnvironments([...environments, name]);
    }
    setDraft('');
    setIsAdding(false);
  };
  const removeEnvironment = (removed: string) => {
    setEnvironments(environments.filter((name) => name !== removed));
    if (activeEnvironment === removed) {
      setActiveEnvironment(DEFAULT_ENVIRONMENT);
    }
  };

  return (
    <SettingsCard>
      <Highlighted id="environments" className="flex w-full flex-col gap-4">
        <SettingsHeader
          title={labels.environments}
          actions={
            <Button
              variant="outline"
              color="text"
              size="sm"
              Icon={Plus}
              label={labels.addEnvironment.value}
              aria-expanded={isAdding}
              onClick={() => setIsAdding(!isAdding)}
            >
              {labels.addEnvironment}
            </Button>
          }
        />
        <SettingsRows>
          {environments.map((environment) => (
            <div
              key={environment}
              className="flex min-h-12 items-center justify-between gap-3 py-2"
            >
              <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3">
                <Radio
                  name={radioGroupName}
                  color="text"
                  size="sm"
                  checked={environment === activeEnvironment}
                  onChange={() => setActiveEnvironment(environment)}
                />
                <span className="text-sm font-medium">{environment}</span>
                {environment === DEFAULT_ENVIRONMENT && (
                  <Tag roundedSize="full" size="xs">
                    {labels.defaultBadge}
                  </Tag>
                )}
              </label>
              {environment !== DEFAULT_ENVIRONMENT && (
                <Button
                  variant="hoverable"
                  color="text"
                  className="hover:text-error"
                  size="icon-sm"
                  Icon={Trash2}
                  label={`${dictionaries.delete.value}: ${environment}`}
                  onClick={() => removeEnvironment(environment)}
                />
              )}
            </div>
          ))}
        </SettingsRows>
        {isAdding && (
          <form
            className="flex gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              addEnvironment();
            }}
          >
            <Input
              aria-label={labels.addEnvironment.value}
              placeholder={labels.environmentPlaceholder.value}
              value={draft}
              onChange={(event) => setDraft(event.currentTarget.value)}
            />
            <Button
              type="submit"
              variant="outline"
              color="text"
              size="sm"
              label={labels.createEnvironment.value}
            >
              {labels.createEnvironment}
            </Button>
          </form>
        )}
      </Highlighted>
    </SettingsCard>
  );
};
