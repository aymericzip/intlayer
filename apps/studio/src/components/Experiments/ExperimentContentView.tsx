import type {
  ExperimentAPI,
  ExperimentArm,
} from '@intlayer/backend-contract/experiment';
import { useGetDictionaries, useGetFlags } from '@intlayer/design-system/api';
import { ArrowRight } from '@intlayer/design-system/icons';
import { Input } from '@intlayer/design-system/input';
import { PopoverHint } from '@intlayer/design-system/popover';
import {
  getAppDatabaseTableSettingsRoute,
  getAppVariantRoute,
} from '@intlayer/design-system/routes';
import { Tag } from '@intlayer/design-system/tag';
import { cn } from '@intlayer/design-system/utils';
import { type FC, type ReactNode, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import {
  DataTableCell,
  DataTableContainer,
  DataTableHeaderCell,
} from '#components/Dashboard/DictionaryListDashboard/DataTableElements';
import { DATA_TABLE_CLASS_NAMES } from '#components/Dashboard/DictionaryListDashboard/dataTableStyles';
import { DatabaseRow } from '#components/Database/DatabaseTable';
import { EmptyState } from '#components/EmptyState/EmptyState';
import { Link } from '#components/Link/Link';
import { PageError } from '#components/PageStates/PageStates';
import { ArmLabel } from './ArmLabel';
import { ExperimentCard } from './ExperimentCard';
import { ExperimentTableSkeleton } from './ExperimentSkeletons';
import { WizardField } from './ExperimentWizard/WizardField';
import { getArmColors } from './utils/armColors';
import {
  formatArmValue,
  getDictionaryVariantName,
  getForcedPreviewQuery,
} from './utils/experimentUtils';

/**
 * Matrix of the linked targets by arm: which arms have their own variant,
 * which inherit `default`, and a link to preview each arm in the app.
 */
export const ExperimentContentView: FC<{ experiment: ExperimentAPI }> = ({
  experiment,
}) => {
  const { content } = useIntlayer('experiments-dashboard');
  const flagsQuery = useGetFlags();
  const flag = flagsQuery.data?.data?.find(
    (candidate) => candidate.key === experiment.flagKey
  );
  const dictionaryKeys = flag?.content?.dictionaries ?? [];
  const tableNames = flag?.content?.tables ?? [];
  const dictionariesQuery = useGetDictionaries(
    { keys: dictionaryKeys, pageSize: 500 },
    { enabled: dictionaryKeys.length > 0 }
  );
  const [origin, setOrigin] = useState('http://localhost:3000');

  // Without the dictionaries, every arm would read as inherited
  if (flagsQuery.isPending || dictionariesQuery.isLoading) {
    return <ExperimentTableSkeleton columnCount={experiment.arms.length + 2} />;
  }

  if (flagsQuery.isError || dictionariesQuery.isError) {
    return (
      <div className="flex flex-1 flex-col px-4 md:px-10">
        <PageError
          onRetry={() => {
            void flagsQuery.refetch();
            if (dictionaryKeys.length > 0) void dictionariesQuery.refetch();
          }}
        />
      </div>
    );
  }

  if (dictionaryKeys.length + tableNames.length === 0) {
    return <EmptyState glyph="book" title={content.noTargets} />;
  }

  const variantsByKey = new Map<string, Set<string>>();

  for (const dictionary of dictionariesQuery.data?.data ?? []) {
    const names = variantsByKey.get(dictionary.key) ?? new Set<string>();

    names.add(getDictionaryVariantName(dictionary));
    variantsByKey.set(dictionary.key, names);
  }

  const renderVariantTag = (
    names: Set<string> | undefined,
    armValue: ExperimentArm['value']
  ) => {
    const value = formatArmValue(armValue);

    if (value === 'default' || armValue === false) {
      return <span className="text-neutral">{content.defaultContent}</span>;
    }

    // A boolean flag serves the variant named after its key (`true`)
    const variantName = armValue === true ? experiment.flagKey : value;

    return names?.has(variantName) ? (
      <Tag color="success" size="xs">
        {content.ownVariant}
      </Tag>
    ) : (
      <Tag color="warning" size="xs">
        {content.inherited}
      </Tag>
    );
  };

  const colors = getArmColors(experiment.arms);
  const targets: {
    name: string;
    kindLabel: ReactNode;
    route: string;
    renderArm: (armValue: ExperimentArm['value']) => ReactNode;
  }[] = [
    ...dictionaryKeys.map((dictionaryKey) => ({
      name: dictionaryKey,
      kindLabel: content.dictionary,
      route: getAppVariantRoute(dictionaryKey),
      renderArm: (armValue: ExperimentArm['value']) =>
        renderVariantTag(variantsByKey.get(dictionaryKey), armValue),
    })),
    ...tableNames.map((tableName) => ({
      name: tableName,
      kindLabel: content.table,
      route: getAppDatabaseTableSettingsRoute(tableName),
      renderArm: () => <span className="text-neutral">-</span>,
    })),
  ];

  return (
    <div className="flex flex-col gap-10 px-4 pb-10 md:px-10">
      <DataTableContainer>
        <thead>
          <tr className={DATA_TABLE_CLASS_NAMES.headerRow}>
            <DataTableHeaderCell scope="col">
              {content.target}
            </DataTableHeaderCell>
            {experiment.arms.map((arm, index) => (
              <DataTableHeaderCell key={formatArmValue(arm.value)} scope="col">
                <ArmLabel arm={arm} color={colors[index]} isCompact />
              </DataTableHeaderCell>
            ))}
            <DataTableHeaderCell scope="col" className="w-10">
              <span className="sr-only">{content.edit}</span>
            </DataTableHeaderCell>
          </tr>
        </thead>
        <tbody>
          {targets.map(({ name, kindLabel, route, renderArm }) => (
            <DatabaseRow
              key={route}
              className={cn(DATA_TABLE_CLASS_NAMES.row, 'group/target')}
            >
              <DataTableCell>
                <span className="flex items-center gap-2">
                  <code dir="ltr" className="font-medium text-text">
                    {name}
                  </code>
                  <span className="text-neutral">{kindLabel}</span>
                </span>
              </DataTableCell>
              {experiment.arms.map((arm) => (
                <DataTableCell key={formatArmValue(arm.value)}>
                  {renderArm(arm.value)}
                </DataTableCell>
              ))}
              <DataTableCell>
                <PopoverHint hint={content.edit} xAlign="end">
                  <Link
                    data-row-link
                    to={route}
                    label={`${content.edit.value} ${name}`}
                    variant="invisible-link"
                    color="text"
                    className="flex size-7 rtl-mirror-icons items-center justify-center rounded-lg text-text/60 group-hover/target:text-text hover:bg-neutral/15"
                  >
                    <ArrowRight className="size-4" aria-hidden />
                  </Link>
                </PopoverHint>
              </DataTableCell>
            </DatabaseRow>
          ))}
        </tbody>
      </DataTableContainer>

      <ExperimentCard title={content.preview} description={content.previewHint}>
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div className="max-w-sm min-w-60 flex-1">
            <WizardField label={content.previewOrigin}>
              {(controlId) => (
                <Input
                  id={controlId}
                  name="preview-origin"
                  dir="ltr"
                  value={origin}
                  onChange={(event) => setOrigin(event.target.value.trim())}
                />
              )}
            </WizardField>
          </div>
          <ul className="flex flex-wrap gap-2">
            {experiment.arms.map((arm) => (
              <li key={formatArmValue(arm.value)}>
                <Link
                  to={`${origin.replace(/\/$/, '')}/?${getForcedPreviewQuery(experiment.flagKey, arm.value)}`}
                  label={`${content.preview.value} ${formatArmValue(arm.value)}`}
                  color="text"
                  variant="button-outlined"
                  isExternalLink
                >
                  <code dir="ltr">{formatArmValue(arm.value)}</code>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </ExperimentCard>
    </div>
  );
};
