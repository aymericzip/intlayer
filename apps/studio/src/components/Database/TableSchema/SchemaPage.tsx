import type { DatabaseTableVersionAPI } from '@intlayer/backend-contract/database';
import type { SchemaChange } from '@intlayer/db/core';
import {
  useClosePreviousTableVersion,
  useGetDatabaseTableVersions,
} from '@intlayer/design-system/api';
import { Badge } from '@intlayer/design-system/badge';
import { ConfirmModal } from '@intlayer/design-system/confirm-modal';
import { CopyButton } from '@intlayer/design-system/copy-button';
import { Braces, ListTree, Languages } from '@intlayer/design-system/icons';
import { CodeBlock } from '@intlayer/design-system/ide';
import { getAppDatabaseTableRoute } from '@intlayer/design-system/routes';
import { ScrollFade } from '@intlayer/design-system/scroll-fade';
import { Select } from '@intlayer/design-system/select';
import { Td, Th, Tr } from '@intlayer/design-system/table';
import { cn, formatFieldLabel } from '@intlayer/design-system/utils';
import { type FC, useMemo, useState } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { Link } from '#components/Link/Link';
import { PageError } from '#components/PageStates/PageStates';
import { CopyableId } from '../CopyableId';
import { SchemaHistorySkeleton } from '../DatabaseSkeletons';
import { DatabaseTable } from '../DatabaseTable';
import { DatabaseTabs, databaseTabClassName } from '../DatabaseTabs';
import { PermissionButton } from '../PermissionButton';
import type { TableDefinitionState } from '../useTableDefinition';
import {
  diffTableVersions,
  getTypeName,
  jsonSchemaToTypeScript,
} from '../utils/schemaPresentation';
import { TableMigrations } from './TableMigrations';

/** Color of a change in the diff (UI-51). */
const getChangeClassName = (change: SchemaChange): string => {
  if (change.kind === 'fieldAdded') return 'border-success text-success';
  if (change.kind === 'fieldRemoved') return 'border-error text-error';

  return 'border-warning text-warning';
};

type SchemaFieldsProps = { definition: TableDefinitionState };

/** Fields of the schema with their constraints (UI-50). */
const SchemaFields: FC<SchemaFieldsProps> = ({ definition }) => {
  const { fieldsTable } = useIntlayer('database-schema');
  const { table, analysis } = definition;
  const uniqueFields = new Set(
    table.options.indexes
      .filter((index) => index.unique)
      .flatMap((index) => index.fields)
  );
  const indexedFields = new Set(
    table.options.indexes.flatMap((index) => index.fields)
  );

  return (
    <ScrollFade orientation="horizontal">
      <DatabaseTable>
        <thead>
          <tr>
            <Th scope="col">{fieldsTable.field}</Th>
            <Th scope="col">{fieldsTable.type}</Th>
            <Th scope="col">{fieldsTable.constraints}</Th>
          </tr>
        </thead>
        <tbody>
          {analysis.fields.map((field) => (
            <Tr key={field.path}>
              <Td>
                <span
                  dir="ltr"
                  style={{ paddingInlineStart: `${field.depth}rem` }}
                >
                  {formatFieldLabel(field.path)}
                </span>
              </Td>
              <Td>
                <span
                  dir="ltr"
                  className="rounded-md bg-neutral/10 px-2 py-1 font-mono text-sm"
                >
                  {field.kind}
                  {field.schema.format ? ` (${field.schema.format})` : ''}
                </span>
              </Td>
              <Td>
                <div className="flex flex-wrap gap-1">
                  {!field.optional && (
                    <Badge color="text" variant="outline" size="sm">
                      {fieldsTable.required}
                    </Badge>
                  )}
                  {field.nullable && (
                    <Badge color="neutral" variant="outline" size="sm">
                      {fieldsTable.nullable}
                    </Badge>
                  )}
                  {field.translatable && (
                    <Badge color="neutral" variant="outline" size="sm">
                      <Languages className="me-1 size-3" aria-hidden />
                      {fieldsTable.translatable}
                      {field.translatable.format
                        ? ` (${field.translatable.format})`
                        : ''}
                    </Badge>
                  )}
                  {uniqueFields.has(field.path) && (
                    <Badge color="text" variant="default" size="sm">
                      {fieldsTable.unique}
                    </Badge>
                  )}
                  {indexedFields.has(field.path) && (
                    <Badge color="neutral" variant="outline" size="sm">
                      {fieldsTable.indexed}
                    </Badge>
                  )}
                  {field.reference && (
                    <Badge color="neutral" variant="outline" size="sm">
                      {fieldsTable.reference}{' '}
                      <Link
                        to={getAppDatabaseTableRoute(field.reference.ref)}
                        label={formatFieldLabel(field.reference.ref)}
                        color="text"
                        underlined
                      >
                        <span dir="ltr">
                          {formatFieldLabel(field.reference.ref)}
                        </span>
                      </Link>{' '}
                      ({fieldsTable.onDelete} {field.reference.onDelete})
                    </Badge>
                  )}
                </div>
              </Td>
            </Tr>
          ))}
        </tbody>
      </DatabaseTable>
    </ScrollFade>
  );
};

type SchemaVersionsProps = {
  definition: TableDefinitionState;
  versions: DatabaseTableVersionAPI[];
};

/** History of the versions and diff between two of them (UI-51). */
const SchemaVersions: FC<SchemaVersionsProps> = ({ definition, versions }) => {
  const { locale } = useLocale();
  const { versionsSection } = useIntlayer('database-schema');
  const sortedVersions = [...versions].sort(
    (first, second) => second.version - first.version
  );
  const [fromVersion, setFromVersion] = useState(
    String(sortedVersions[1]?.version ?? '')
  );
  const [toVersion, setToVersion] = useState(
    String(sortedVersions[0]?.version ?? '')
  );
  const dateFormat = new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  const report = useMemo(() => {
    const from = versions.find(
      (version) => String(version.version) === fromVersion
    );
    const to = versions.find(
      (version) => String(version.version) === toVersion
    );

    return from && to ? diffTableVersions(definition.table, from, to) : null;
  }, [versions, fromVersion, toVersion, definition.table]);

  const versionSelect = (
    value: string,
    onChange: (value: string) => void,
    label: string
  ) => (
    <Select value={value} onValueChange={onChange}>
      <Select.Trigger aria-label={label} className="w-28">
        <Select.Value />
      </Select.Trigger>
      <Select.Content>
        {sortedVersions.map((version) => (
          <Select.Item key={version.version} value={String(version.version)}>
            v{version.version}
          </Select.Item>
        ))}
      </Select.Content>
    </Select>
  );

  return (
    <section
      className="flex flex-col gap-4"
      aria-label={versionsSection.title.value}
    >
      <h2 className="text-lg font-medium">{versionsSection.title}</h2>
      <ol className="flex flex-col gap-1 text-sm">
        {sortedVersions.map((version) => (
          <li
            key={version.version}
            className="flex flex-wrap items-center gap-3"
          >
            <span className="font-medium">v{version.version}</span>
            <time dateTime={version.createdAt}>
              {dateFormat.format(new Date(version.createdAt))}
            </time>
            {version.createdBy &&
              (version.createdBy.name ? (
                <span className="text-neutral">{version.createdBy.name}</span>
              ) : (
                <CopyableId id={version.createdBy.id} />
              ))}
            <CopyableId
              id={version.schemaHash}
              display={version.schemaHash.slice(0, 19)}
              className="text-xs"
            />
          </li>
        ))}
      </ol>
      {sortedVersions.length > 1 && (
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span>{versionsSection.compare}</span>
            {versionSelect(
              fromVersion,
              setFromVersion,
              versionsSection.from.value
            )}
            <span aria-hidden className="rtl:-scale-x-100">
              →
            </span>
            {versionSelect(toVersion, setToVersion, versionsSection.to.value)}
          </div>
          {report && (
            <div className="flex flex-col gap-2">
              <Badge
                color="neutral"
                variant="outline"
                size="sm"
                className="self-start"
              >
                {versionsSection.classifications[report.classification]}
              </Badge>
              {report.changes.length === 0 ? (
                <p className="text-sm text-neutral">
                  {versionsSection.noChange}
                </p>
              ) : (
                <ul className="flex flex-col gap-1 text-sm">
                  {report.changes.map((change) => (
                    <li
                      key={`${change.kind}-${change.path ?? ''}`}
                      className={cn(
                        'border-s-2 ps-2',
                        getChangeClassName(change)
                      )}
                    >
                      <span dir="ltr">
                        {change.path ?? definition.table.name}
                      </span>
                      : {change.message}
                      {change.compatibility === 'incompatible' && (
                        <span className="ms-2 font-medium">
                          ({versionsSection.incompatible})
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
};

type SchemaPageProps = { definition: TableDefinitionState };

/**
 * Schema of a table, read-only (UI-50): fields, constraints, references and
 * relations, raw JSON Schema, copyable TypeScript type; history and diff of
 * the versions (UI-51); version N-1 still served (UI-52).
 */
export const SchemaPage: FC<SchemaPageProps> = ({ definition }) => {
  const { locale } = useLocale();
  const content = useIntlayer('database-schema');
  const { table } = definition;
  const [isRawSchemaShown, setIsRawSchemaShown] = useState(false);
  const [isCloseOpen, setIsCloseOpen] = useState(false);
  const versionsQuery = useGetDatabaseTableVersions(table.name);
  const closePreviousVersion = useClosePreviousTableVersion();
  const typeScript = jsonSchemaToTypeScript(
    getTypeName(table.name),
    table.jsonSchema
  );
  const relations = Object.entries(table.options.relations ?? {});
  const dateFormat = new Intl.DateTimeFormat(locale, { dateStyle: 'long' });

  return (
    // Room after the last section (Versions), at the bottom of the page
    <div className="flex flex-col gap-8 pb-20">
      {table.previousVersion && (
        <div
          aria-live="polite"
          className="flex flex-wrap items-center gap-3 rounded-xl border border-warning p-3 text-sm"
        >
          <span>
            {content.previousVersion.served({
              version: String(table.previousVersion.version),
              date: dateFormat.format(
                new Date(table.previousVersion.servedUntil)
              ),
            })}
          </span>
          <PermissionButton
            permission="databaseSchema:admin"
            label={content.previousVersion.close.value}
            variant="outline"
            color="text"
            size="sm"
            onClick={() => setIsCloseOpen(true)}
          >
            {content.previousVersion.close}
          </PermissionButton>
        </div>
      )}

      <section
        className="flex flex-col gap-3"
        aria-label={content.fieldsTitle.value}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-medium">
            <span dir="ltr">{formatFieldLabel(table.name)}</span>{' '}
            <span className="text-text/60">v{table.version}</span>
          </h2>
          <DatabaseTabs
            label={content.fieldsTitle.value}
            selected={isRawSchemaShown ? 'json' : 'fields'}
            tabs={[
              <button
                key="fields"
                type="button"
                className={databaseTabClassName}
                onClick={() => setIsRawSchemaShown(false)}
              >
                <ListTree className="size-4" aria-hidden />
                {content.fieldsTitle}
              </button>,
              <button
                key="json"
                type="button"
                className={databaseTabClassName}
                onClick={() => setIsRawSchemaShown(true)}
              >
                <Braces className="size-4" aria-hidden />
                {content.rawSchema}
              </button>,
            ]}
          />
        </div>
        {isRawSchemaShown ? (
          <CodeBlock
            lang="json"
            dir="ltr"
            className="max-h-[60vh] overflow-auto rounded-xl bg-neutral/10 p-5 text-sm"
          >
            {JSON.stringify(table.jsonSchema, null, 2)}
          </CodeBlock>
        ) : (
          <SchemaFields definition={definition} />
        )}
      </section>

      {relations.length > 0 && (
        <section
          className="flex flex-col gap-2"
          aria-label={content.relationsTitle.value}
        >
          <h2 className="text-lg font-medium">{content.relationsTitle}</h2>
          <ul className="flex flex-col gap-1 text-sm">
            {relations.map(([name, relation]) => {
              const targetTable =
                relation.table ??
                definition.analysis.fieldsByPath.get(relation.field)?.reference
                  ?.ref;

              return (
                <li key={name} className="flex flex-wrap gap-2">
                  <span className="font-medium" dir="ltr">
                    {formatFieldLabel(name)}
                  </span>
                  <span className="text-neutral">
                    {relation.table
                      ? content.inverseRelation
                      : content.directRelation}
                  </span>
                  {targetTable && (
                    <Link
                      to={getAppDatabaseTableRoute(targetTable)}
                      label={formatFieldLabel(targetTable)}
                      color="text"
                      underlined
                    >
                      <span dir="ltr">
                        {formatFieldLabel(targetTable)} ·{' '}
                        {formatFieldLabel(relation.field)}
                      </span>
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section
        className="flex flex-col gap-2"
        aria-label={content.typeScriptTitle.value}
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-medium">{content.typeScriptTitle}</h2>
          <CopyButton content={typeScript} />
        </div>
        <CodeBlock
          lang="typescript"
          dir="ltr"
          className="rounded-xl bg-neutral/10 p-5 text-sm"
        >
          {typeScript}
        </CodeBlock>
      </section>

      <TableMigrations table={table.name} />

      {versionsQuery.isPending ? (
        <SchemaHistorySkeleton />
      ) : versionsQuery.isError ? (
        <PageError size="sm" onRetry={() => versionsQuery.refetch()} />
      ) : (
        <SchemaVersions
          definition={definition}
          versions={versionsQuery.data?.data?.versions ?? []}
        />
      )}

      {table.previousVersion && (
        <ConfirmModal
          isOpen={isCloseOpen}
          onClose={() => setIsCloseOpen(false)}
          onConfirm={async () => {
            if (!table.previousVersion) return;
            await closePreviousVersion.mutateAsync({
              table: table.name,
              version: table.previousVersion.version,
            });
            setIsCloseOpen(false);
          }}
          title={content.previousVersion.closeTitle}
          confirmLabel={content.previousVersion.close.value}
          isDestructive
          isLoading={closePreviousVersion.isPending}
        >
          <p className="text-sm">{content.previousVersion.closeDescription}</p>
        </ConfirmModal>
      )}
    </div>
  );
};
