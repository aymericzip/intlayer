import type { FlagAPI } from '@intlayer/backend-contract/flag';
import { Accordion } from '@intlayer/design-system/accordion';
import { Container } from '@intlayer/design-system/container';
import { Input } from '@intlayer/design-system/input';
import {
  getAppDatabaseTableSettingsRoute,
  getAppVariantRoute,
} from '@intlayer/design-system/routes';
import { Select } from '@intlayer/design-system/select';
import { Flag } from 'lucide-react';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { EmptyState } from '#components/EmptyState/EmptyState';
import { Link } from '#components/Link/Link';
import {
  type ExperimentDraft,
  getDefaultArms,
  getExperimentKeyFromName,
  getFlagValues,
  renameDraft,
} from '../utils/experimentUtils';
import { WizardField } from './WizardField';

type TargetStepProps = {
  draft: ExperimentDraft;
  flags: FlagAPI[];
  onChange: (draft: ExperimentDraft) => void;
};

/** Name, hypothesis and the flag (code or content) the experiment drives. */
export const TargetStep: FC<TargetStepProps> = ({ draft, flags, onChange }) => {
  const { wizard } = useIntlayer('experiments-dashboard');
  const codeFlags = flags.filter((flag) => flag.kind !== 'content');
  const contentFlags = flags.filter((flag) => flag.kind === 'content');
  const selectedFlag = flags.find((flag) => flag.key === draft.flagKey);
  const linkedDictionaries = selectedFlag?.content?.dictionaries ?? [];
  const linkedTables = selectedFlag?.content?.tables ?? [];

  const handleFlagChange = (flagKey: string) => {
    const flag = flags.find((candidate) => candidate.key === flagKey);

    if (!flag) return;

    onChange({
      ...draft,
      flagKey,
      arms: getDefaultArms(getFlagValues(flag), flag.value),
    });
  };

  if (flags.length === 0) {
    return <EmptyState size="sm" Icon={Flag} title={wizard.target.noFlags} />;
  }

  return (
    <div className="flex flex-col gap-5">
      <WizardField label={wizard.name}>
        {(id) => (
          <Input
            id={id}
            name="experiment-name"
            value={draft.name}
            placeholder={wizard.namePlaceholder.value}
            onChange={(event) =>
              onChange(renameDraft(draft, event.target.value))
            }
          />
        )}
      </WizardField>
      <WizardField label={wizard.target.flag} hint={wizard.target.flagHint}>
        {(id) => (
          <Select value={draft.flagKey ?? ''} onValueChange={handleFlagChange}>
            <Select.Trigger id={id} className="w-full">
              <Select.Value placeholder={wizard.target.select.value} />
            </Select.Trigger>
            <Select.Content>
              {codeFlags.length > 0 && (
                <Select.Group>
                  <Select.Label>{wizard.target.codeFlags}</Select.Label>
                  {codeFlags.map((flag) => (
                    <Select.Item key={flag.key} value={flag.key}>
                      <span dir="ltr">{flag.key}</span>
                    </Select.Item>
                  ))}
                </Select.Group>
              )}
              {contentFlags.length > 0 && (
                <Select.Group>
                  <Select.Label>{wizard.target.contentFlags}</Select.Label>
                  {contentFlags.map((flag) => (
                    <Select.Item key={flag.key} value={flag.key}>
                      <span dir="ltr">{flag.key}</span>
                    </Select.Item>
                  ))}
                </Select.Group>
              )}
            </Select.Content>
          </Select>
        )}
      </WizardField>

      {selectedFlag && (
        <Container
          roundedSize="xl"
          border
          borderColor="neutral"
          padding="md"
          gap="sm"
          className="text-sm"
        >
          <p>
            <span className="text-neutral">{wizard.target.currentValue}: </span>
            <code dir="ltr">{String(selectedFlag.value)}</code>
          </p>
          <p className="font-medium">{wizard.target.linked}</p>
          {linkedDictionaries.length + linkedTables.length === 0 ? (
            <p className="text-neutral">{wizard.target.noLinked}</p>
          ) : (
            <ul className="flex flex-col gap-1">
              {linkedDictionaries.map((dictionaryKey) => (
                <li key={dictionaryKey}>
                  <Link
                    to={getAppVariantRoute(dictionaryKey)}
                    label={dictionaryKey}
                    color="text"
                    variant="hoverable"
                  >
                    <span dir="ltr" className="font-mono">
                      {dictionaryKey}
                    </span>
                  </Link>
                </li>
              ))}
              {linkedTables.map((tableName) => (
                <li key={tableName}>
                  <Link
                    to={getAppDatabaseTableSettingsRoute(tableName)}
                    label={tableName}
                    color="text"
                    variant="hoverable"
                  >
                    <span dir="ltr" className="font-mono">
                      {tableName}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Container>
      )}

      <WizardField
        label={
          <>
            {wizard.hypothesis}{' '}
            <span className="font-normal text-neutral">
              ({wizard.optional})
            </span>
          </>
        }
      >
        {(id) => (
          <Input
            id={id}
            name="experiment-hypothesis"
            value={draft.hypothesis}
            placeholder={wizard.hypothesisPlaceholder.value}
            onChange={(event) =>
              onChange({ ...draft, hypothesis: event.target.value })
            }
          />
        )}
      </WizardField>
      <Accordion header={wizard.advanced} label={wizard.advanced.value}>
        <div className="p-2">
          {' '}
          <WizardField label={wizard.key} hint={wizard.keyHint}>
            {(id) => (
              <Input
                id={id}
                name="experiment-key"
                dir="ltr"
                className="font-mono"
                value={draft.key}
                onChange={(event) =>
                  onChange({
                    ...draft,
                    key: getExperimentKeyFromName(event.target.value),
                  })
                }
              />
            )}
          </WizardField>
        </div>{' '}
      </Accordion>
    </div>
  );
};
