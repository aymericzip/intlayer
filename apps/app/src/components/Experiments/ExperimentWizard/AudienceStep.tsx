import { Accordion } from '@intlayer/design-system/accordion';
import { Input } from '@intlayer/design-system/input';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { FlagAudienceFields } from '../FlagAudienceFields';
import type { ExperimentDraft } from '../utils/experimentUtils';
import { WizardField } from './WizardField';

type AudienceStepProps = {
  draft: ExperimentDraft;
  onChange: (draft: ExperimentDraft) => void;
};

/** Allocation and the criteria visitors must match; empty criteria match all. */
export const AudienceStep: FC<AudienceStepProps> = ({ draft, onChange }) => {
  const { wizard } = useIntlayer('experiments-dashboard');
  const { audience } = wizard;
  const { locales, countries, urlPatterns, devices, layer } = draft;
  const isTargeted =
    [locales, countries, urlPatterns, devices].some(
      (criterion) => criterion.length > 0
    ) || layer !== '';

  return (
    <div className="flex flex-col gap-5">
      <WizardField label={audience.allocation} hint={audience.allocationHint}>
        {(id) => (
          <span className="flex items-center gap-2">
            <span className="w-20">
              <Input
                id={id}
                name="audience-allocation"
                type="number"
                min={1}
                max={100}
                value={draft.allocationPercent}
                onChange={(event) =>
                  onChange({
                    ...draft,
                    allocationPercent: Number(event.target.value),
                  })
                }
              />
            </span>
            <span className="text-neutral">%</span>
          </span>
        )}
      </WizardField>
      <Accordion
        header={audience.targeting}
        label={audience.targeting.value}
        defaultIsOpen={isTargeted}
      >
        <div className="flex flex-col gap-5 p-2">
          <p className="text-sm text-neutral">{audience.listHint}</p>
          <FlagAudienceFields
            name="audience"
            audience={{ locales, countries, urlPatterns, devices }}
            onChange={(criteria) => onChange({ ...draft, ...criteria })}
          />
          <WizardField label={audience.layer} hint={audience.layerHint}>
            {(id) => (
              <Input
                id={id}
                name="audience-layer"
                dir="ltr"
                value={layer}
                onChange={(event) =>
                  onChange({ ...draft, layer: event.target.value })
                }
              />
            )}
          </WizardField>
        </div>
      </Accordion>
    </div>
  );
};
