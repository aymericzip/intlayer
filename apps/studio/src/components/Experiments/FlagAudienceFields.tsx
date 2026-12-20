import { Checkbox, Input } from '@intlayer/design-system/input';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { parseListField, WizardField } from './ExperimentWizard/WizardField';

/** Audience of a rule, as edited in the CMS. */
export type RuleAudience = {
  locales?: string[];
  countries?: string[];
  urlPatterns?: string[];
  devices?: ('mobile' | 'desktop' | 'tablet')[];
};

const DEVICES = ['mobile', 'tablet', 'desktop'] as const;

/** Drops the criteria left empty, the form of the backend contract. */
export const compactAudience = (audience: RuleAudience): RuleAudience =>
  Object.fromEntries(
    Object.entries(audience).filter(([, values]) => values.length > 0)
  );

type FlagAudienceFieldsProps = {
  /** Prefix of the control names, unique per rule. */
  name: string;
  audience: RuleAudience;
  onChange: (audience: RuleAudience) => void;
};

/** Languages, countries, pages and devices of a rule. */
export const FlagAudienceFields: FC<FlagAudienceFieldsProps> = ({
  name,
  audience,
  onChange,
}) => {
  const { wizard } = useIntlayer('experiments-dashboard');
  const labels = wizard.audience;

  return (
    <div className="flex flex-col gap-3">
      <WizardField label={labels.locales}>
        {(id) => (
          <Input
            id={id}
            name={`${name}-locales`}
            dir="ltr"
            placeholder={labels.localesPlaceholder.value}
            defaultValue={audience.locales?.join(', ')}
            onChange={(event) =>
              onChange({
                ...audience,
                locales: parseListField(event.target.value),
              })
            }
          />
        )}
      </WizardField>
      <WizardField label={labels.countries}>
        {(id) => (
          <Input
            id={id}
            name={`${name}-countries`}
            dir="ltr"
            placeholder={labels.countriesPlaceholder.value}
            defaultValue={audience.countries?.join(', ')}
            onChange={(event) =>
              onChange({
                ...audience,
                countries: parseListField(event.target.value).map((country) =>
                  country.toUpperCase()
                ),
              })
            }
          />
        )}
      </WizardField>
      <WizardField label={labels.urlPatterns}>
        {(id) => (
          <Input
            id={id}
            name={`${name}-urls`}
            dir="ltr"
            placeholder={labels.urlPatternsPlaceholder.value}
            defaultValue={audience.urlPatterns?.join(', ')}
            onChange={(event) =>
              onChange({
                ...audience,
                urlPatterns: parseListField(event.target.value),
              })
            }
          />
        )}
      </WizardField>
      <fieldset>
        <legend className="mb-2 text-sm font-medium">{labels.devices}</legend>
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          {DEVICES.map((device) => (
            <div key={device}>
              <Checkbox
                size="sm"
                color="text"
                name={`${name}-device-${device}`}
                label={labels[device]}
                checked={audience.devices?.includes(device) ?? false}
                onChange={(event) =>
                  onChange({
                    ...audience,
                    devices: event.target.checked
                      ? [...(audience.devices ?? []), device]
                      : (audience.devices ?? []).filter(
                          (current) => current !== device
                        ),
                  })
                }
              />
            </div>
          ))}
        </div>
      </fieldset>
    </div>
  );
};
