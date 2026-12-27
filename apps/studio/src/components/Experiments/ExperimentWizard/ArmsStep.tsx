import type { FlagAPI } from '@intlayer/backend-contract/flag';
import { Plus } from '@intlayer/design-system/icons';
import { Checkbox, Input, Radio } from '@intlayer/design-system/input';
import { getAppVariantRoute } from '@intlayer/design-system/routes';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import {
  DataTableCell as Td,
  DataTableContainer,
  DataTableHeaderCell as Th,
  DataTableStaticRow as Tr,
} from '#components/Dashboard/DictionaryListDashboard/DataTableElements';
import { DATA_TABLE_CLASS_NAMES } from '#components/Dashboard/DictionaryListDashboard/dataTableStyles';
import { Link } from '#components/Link/Link';
import {
  type ExperimentDraft,
  formatArmValue,
  getArmShares,
  getFlagValues,
} from '../utils/experimentUtils';

type ArmsStepProps = {
  draft: ExperimentDraft;
  flag: FlagAPI | undefined;
  onChange: (draft: ExperimentDraft) => void;
};

/** Arms are the values of the flag; weights split the visitors. */
export const ArmsStep: FC<ArmsStepProps> = ({ draft, flag, onChange }) => {
  const { wizard } = useIntlayer('experiments-dashboard');

  if (!flag) return null;

  const values = getFlagValues(flag);
  const shares = getArmShares(draft.arms);
  const firstDictionary = flag.content?.dictionaries[0];

  const toggleValue = (value: string | boolean, isIncluded: boolean) => {
    const arms = isIncluded
      ? [...draft.arms, { value, weight: 1, isControl: false }]
      : draft.arms.filter((arm) => arm.value !== value);

    onChange({ ...draft, arms });
  };

  const updateArm = (
    value: string | boolean,
    patch: Partial<ExperimentDraft['arms'][number]>
  ) =>
    onChange({
      ...draft,
      arms: draft.arms.map((arm) =>
        arm.value === value ? { ...arm, ...patch } : arm
      ),
    });

  const setControl = (value: string | boolean) =>
    onChange({
      ...draft,
      arms: draft.arms.map((arm) => ({
        ...arm,
        isControl: arm.value === value,
      })),
    });

  return (
    <div className="flex flex-col gap-4">
      <DataTableContainer>
        <thead>
          <tr className={DATA_TABLE_CLASS_NAMES.headerRow}>
            <Th scope="col">
              <span className="sr-only">{wizard.arms.include}</span>
            </Th>
            <Th scope="col">{wizard.arms.value}</Th>
            <Th scope="col">{wizard.arms.weight}</Th>
            <Th scope="col">{wizard.arms.share}</Th>
            <Th scope="col">{wizard.arms.control}</Th>
          </tr>
        </thead>
        <tbody>
          {values.map((value) => {
            const armIndex = draft.arms.findIndex((arm) => arm.value === value);
            const arm = draft.arms[armIndex];
            const label = formatArmValue(value);

            return (
              <Tr key={label}>
                <Td>
                  <Checkbox
                    size="sm"
                    color="text"
                    name={`arm-include-${label}`}
                    aria-label={`${wizard.arms.include.value} ${label}`}
                    checked={Boolean(arm)}
                    onChange={(event) =>
                      toggleValue(value, event.target.checked)
                    }
                  />
                </Td>
                <Td>
                  <code dir="ltr">{label}</code>
                </Td>
                <Td>
                  {arm && (
                    <div className="w-20">
                      <Input
                        name={`arm-weight-${label}`}
                        type="number"
                        min={0.1}
                        step={0.1}
                        aria-label={`${wizard.arms.weight.value} ${label}`}
                        value={arm.weight}
                        onChange={(event) =>
                          updateArm(value, {
                            weight: Number(event.target.value),
                          })
                        }
                      />
                    </div>
                  )}
                </Td>
                <Td className="tabular-nums">
                  {arm ? `${Math.round(shares[armIndex] ?? 0)} %` : '—'}
                </Td>
                <Td>
                  {arm && (
                    <Radio
                      id={`experiment-control-${label}`}
                      name="experiment-control"
                      size="xs"
                      checked={arm.isControl}
                      onChange={() => setControl(value)}
                      label={
                        arm.isControl
                          ? wizard.arms.control
                          : wizard.arms.setControl
                      }
                    />
                  )}
                </Td>
              </Tr>
            );
          })}
        </tbody>
      </DataTableContainer>
      <p className="text-sm text-neutral">{wizard.arms.weightHint}</p>
      {firstDictionary && (
        <Link
          to={getAppVariantRoute(firstDictionary)}
          label={wizard.arms.createVariant.value}
          color="text"
          variant="button-outlined"
          className="w-fit"
        >
          <Plus className="size-4" aria-hidden />
          {wizard.arms.createVariant}
        </Link>
      )}
    </div>
  );
};
