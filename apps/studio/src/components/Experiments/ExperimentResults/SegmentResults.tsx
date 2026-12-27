import type { ExperimentResults } from '@intlayer/backend-contract/experiment';
import { AnimatedNumber } from '@intlayer/design-system/animated-number';
import { Select } from '@intlayer/design-system/select';
import { type FC, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import {
  DataTableCell,
  DataTableContainer,
  DataTableHeaderCell,
  DataTableStaticRow,
} from '#components/Dashboard/DictionaryListDashboard/DataTableElements';
import { DATA_TABLE_CLASS_NAMES } from '#components/Dashboard/DictionaryListDashboard/dataTableStyles';
import { ArmLabel } from '../ArmLabel';
import { getArmColors } from '../utils/armColors';
import {
  formatArmValue,
  LIFT_FORMAT,
  RATE_FORMAT,
} from '../utils/experimentUtils';

type SegmentDimension = ExperimentResults['segments'][number]['dimension'];

/** Results by language, country, device or content revision; hidden when none. */
export const SegmentResults: FC<{ results: ExperimentResults }> = ({
  results: { arms, segments },
}) => {
  const { results } = useIntlayer('experiments-dashboard');
  const dimensions = [...new Set(segments.map((segment) => segment.dimension))];
  const [selected, setSelected] = useState<SegmentDimension | undefined>();
  const dimension = selected ?? dimensions[0];

  if (!dimension) return null;

  const colors = getArmColors(arms);
  const rows = segments.filter((segment) => segment.dimension === dimension);

  return (
    <section className="flex flex-col gap-4">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h3 className="text-base font-medium">{results.segments.title}</h3>
          <p className="text-sm text-neutral">{results.segments.warning}</p>
        </div>
        <Select
          value={dimension}
          onValueChange={(value) => setSelected(value as SegmentDimension)}
        >
          <Select.Trigger
            aria-label={results.segments.title.value}
            className="w-44"
          >
            <Select.Value />
          </Select.Trigger>
          <Select.Content>
            {dimensions.map((value) => (
              <Select.Item key={value} value={value}>
                {results.segments[value]}
              </Select.Item>
            ))}
          </Select.Content>
        </Select>
      </header>
      <DataTableContainer>
        <thead>
          <tr className={DATA_TABLE_CLASS_NAMES.headerRow}>
            <DataTableHeaderCell scope="col">
              {results.segments[dimension]}
            </DataTableHeaderCell>
            {arms.map((arm, index) => (
              <DataTableHeaderCell key={formatArmValue(arm.value)} scope="col">
                <ArmLabel arm={arm} color={colors[index]} isCompact />
              </DataTableHeaderCell>
            ))}
          </tr>
        </thead>
        <tbody className="tabular-nums">
          {rows.map((segment) => (
            <DataTableStaticRow key={segment.segment}>
              <DataTableCell className="font-medium text-text">
                <code dir="ltr">{segment.segment}</code>
              </DataTableCell>
              {arms.map((arm) => {
                const result = segment.arms.find(
                  (candidate) => candidate.value === arm.value
                );

                return (
                  <DataTableCell key={formatArmValue(arm.value)}>
                    {result && result.exposed > 0 ? (
                      <span className="inline-flex gap-2">
                        <span>
                          <AnimatedNumber
                            value={result.rate}
                            format={RATE_FORMAT}
                          />
                        </span>
                        {result.lift !== null && (
                          <span className="text-neutral">
                            <AnimatedNumber
                              value={result.lift}
                              format={LIFT_FORMAT}
                            />
                          </span>
                        )}
                      </span>
                    ) : (
                      <span className="text-neutral">—</span>
                    )}
                  </DataTableCell>
                );
              })}
            </DataTableStaticRow>
          ))}
        </tbody>
      </DataTableContainer>
    </section>
  );
};
