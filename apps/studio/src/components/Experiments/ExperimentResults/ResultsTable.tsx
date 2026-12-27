import type { ExperimentArmResult } from '@intlayer/backend-contract/experiment';
import { AnimatedNumber } from '@intlayer/design-system/animated-number';
import type { FC } from 'react';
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

const CHANCE_FORMAT = { style: 'percent', maximumFractionDigits: 1 } as const;

type ResultsTableProps = {
  arms: ExperimentArmResult[];
  /** Highlights the arm that wins the verdict. */
  winnerValue?: string | boolean;
};

/** Figure that does not exist yet, or not for this arm. */
const NoFigure: FC = () => <span className="text-neutral">—</span>;

/** One row per arm: exposure, rate, lift with its interval, chance to win. */
export const ResultsTable: FC<ResultsTableProps> = ({ arms, winnerValue }) => {
  const { results } = useIntlayer('experiments-dashboard');
  const { columns } = results;
  const colors = getArmColors(arms);
  // Estimates made without a visitor (±160 %, 50 %) only mislead
  const hasEstimates = arms.every((arm) => arm.exposed > 0);

  return (
    <DataTableContainer>
      <thead>
        <tr className={DATA_TABLE_CLASS_NAMES.headerRow}>
          {[
            columns.arm,
            columns.exposed,
            columns.conversions,
            columns.rate,
            columns.lift,
            columns.best,
          ].map((column) => (
            <DataTableHeaderCell key={column.value} scope="col">
              {column}
            </DataTableHeaderCell>
          ))}
        </tr>
      </thead>
      <tbody className="tabular-nums">
        {arms.map((arm, index) => (
          <DataTableStaticRow
            key={formatArmValue(arm.value)}
            className={
              arm.value === winnerValue
                ? 'bg-success/10 hover:bg-success/15'
                : undefined
            }
          >
            <DataTableCell className="font-medium text-text">
              <ArmLabel arm={arm} color={colors[index]} />
            </DataTableCell>
            <DataTableCell>
              <AnimatedNumber value={arm.exposed} />
            </DataTableCell>
            <DataTableCell>
              <AnimatedNumber value={arm.conversions} />
            </DataTableCell>
            <DataTableCell>
              {arm.exposed > 0 ? (
                <AnimatedNumber value={arm.rate} format={RATE_FORMAT} />
              ) : (
                <NoFigure />
              )}
            </DataTableCell>
            <DataTableCell>
              {hasEstimates && arm.lift !== null ? (
                <span className="flex flex-col">
                  <span className="font-medium text-text">
                    <AnimatedNumber value={arm.lift} format={LIFT_FORMAT} />
                  </span>
                  {arm.liftInterval && (
                    <span
                      dir="ltr"
                      className="text-xs text-neutral"
                      title={columns.interval.value}
                    >
                      <AnimatedNumber
                        value={arm.liftInterval[0]}
                        format={LIFT_FORMAT}
                      />{' '}
                      →{' '}
                      <AnimatedNumber
                        value={arm.liftInterval[1]}
                        format={LIFT_FORMAT}
                      />
                    </span>
                  )}
                </span>
              ) : (
                <NoFigure />
              )}
            </DataTableCell>
            <DataTableCell>
              {hasEstimates ? (
                <AnimatedNumber
                  value={arm.probabilityBest}
                  format={CHANCE_FORMAT}
                />
              ) : (
                <NoFigure />
              )}
            </DataTableCell>
          </DataTableStaticRow>
        ))}
      </tbody>
    </DataTableContainer>
  );
};
