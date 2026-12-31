import type { GlossaryTermAPI } from '@intlayer/backend-contract/glossary';
import { useGlossaryAPI, useSession } from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { useDictionaryAccess } from '@intlayer/design-system/dictionary-field-editor';
import { Pencil, Plus, Trash2 } from '@intlayer/design-system/icons';
import { Modal } from '@intlayer/design-system/modal';
import { PopoverHint } from '@intlayer/design-system/popover';
import { EmptyState } from '@intlayer/design-system/studio';
import { Tag } from '@intlayer/design-system/tag';
import type { Locale } from '@intlayer/types/allLocales';
import { getLocaleName } from 'intlayer';
import { type FC, useState } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { TableColumnsMenu } from '#components/ColumnsPopover/TableColumnsMenu';
import { DictionaryTable } from '#components/Dashboard/DictionaryListDashboard/DictionaryTable';
import { EmptyCell } from '#components/Dashboard/DictionaryListDashboard/EmptyCell';
import { ExportButton } from '#components/DataTransfer/ExportButton';
import { ImportButton } from '#components/DataTransfer/ImportButton';
import { NoResults } from '#components/EmptyState/NoResults';
import { ListToolbar } from '#components/ListToolbar/ListToolbar';
import { LockedDeleteButton } from '#components/LockedDeleteButton/LockedDeleteButton';
import { useColumnVisibility } from '#hooks/useColumnVisibility';
import { type DataTableColumnDef, useDataTable } from '#utils/reactTable';
import { DeleteGlossaryTermModal } from './DeleteGlossaryTermModal';
import { GlossaryTermForm } from './GlossaryTermForm';
import {
  filterGlossaryTerms,
  getOverriddenTermIds,
} from './utils/glossaryTerms';
import {
  importGlossaryTerms,
  parseTerm,
  toPortableTerm,
} from './utils/glossaryTransfer';

type GlossaryTermListProps = {
  terms: GlossaryTermAPI[];
};

/** Identifies the list, whose columns can be hidden and reordered. */
const TABLE_ID = 'glossary';

/**
 * Glossary of the project: the terms of the pushed configuration, read only,
 * then those added in Studio.
 */
export const GlossaryTermList: FC<GlossaryTermListProps> = ({ terms }) => {
  const content = useIntlayer('glossary-dashboard');
  const { locale: interfaceLocale } = useLocale();
  const { session } = useSession();
  const access = useDictionaryAccess();
  const glossaryAPI = useGlossaryAPI();
  const [search, setSearch] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editedTerm, setEditedTerm] = useState<GlossaryTermAPI>();
  const [termToDelete, setTermToDelete] = useState<GlossaryTermAPI | null>(
    null
  );

  const permissions = session?.permissions ?? [];
  const canWrite =
    permissions.includes('glossary:write') && access.write !== 'none';
  const canDelete = permissions.includes('glossary:admin') && !session?.isDemo;
  const overriddenTermIds = getOverriddenTermIds(terms);

  const openForm = (term?: GlossaryTermAPI) => {
    setEditedTerm(term);
    setIsFormOpen(true);
  };

  const columns: DataTableColumnDef<GlossaryTermAPI>[] = [
    {
      id: 'term',
      header: content.columns.term.value,
      cell: ({ row }) => (
        <div className="flex flex-col gap-1">
          <bdi className="font-medium">{row.original.term}</bdi>
          {row.original.description && (
            <bdi className="line-clamp-2 max-w-sm whitespace-normal text-neutral">
              {row.original.description}
            </bdi>
          )}
        </div>
      ),
    },
    {
      id: 'translations',
      header: content.columns.translations.value,
      cell: ({ row }) => {
        const { translate, translations } = row.original;
        const entries = Object.entries(translations);

        if (!translate) {
          return <span className="text-neutral">{content.doNotTranslate}</span>;
        }

        if (entries.length === 0) return <EmptyCell />;

        return (
          <ul className="flex max-w-lg flex-wrap gap-x-4 gap-y-1 whitespace-normal">
            {entries.map(([locale, translation]) => (
              <li key={locale}>
                <abbr
                  title={getLocaleName(locale as Locale, interfaceLocale)}
                  className="me-1.5 text-xs text-neutral no-underline"
                >
                  {locale}
                </abbr>
                <bdi lang={locale}>{translation}</bdi>
              </li>
            ))}
          </ul>
        );
      },
    },
    {
      id: 'source',
      header: content.columns.source.value,
      cell: ({ row }) => {
        const { id, source } = row.original;

        if (source === 'configuration') {
          return (
            <PopoverHint
              hint={content.sources.configurationHint}
              panelClassName="max-w-xs whitespace-normal"
            >
              <Tag color="neutral" size="xs">
                {content.sources.configuration}
              </Tag>
            </PopoverHint>
          );
        }

        return (
          <div className="flex flex-col">
            <bdi>Studio</bdi>
            {id && overriddenTermIds.has(id) && (
              <span className="text-xs text-neutral">
                {content.sources.overridden}
              </span>
            )}
          </div>
        );
      },
    },
    {
      id: 'actions',
      header: '',
      cell: ({ row }) =>
        row.original.source === 'configuration' ? (
          canDelete && (
            <div className="flex justify-end">
              <LockedDeleteButton
                label={content.delete.label.value}
                hint={content.sources.configurationHint}
                hintText={String(content.sources.configurationHint.value)}
              />
            </div>
          )
        ) : (
          <div className="flex justify-end gap-1">
            {canWrite && (
              <Button
                variant="hoverable"
                color="text"
                size="icon-sm"
                Icon={Pencil}
                label={content.editTerm.value}
                onClick={() => openForm(row.original)}
              />
            )}
            {canDelete && (
              <Button
                variant="hoverable"
                color="text"
                className="hover:text-error"
                size="icon-sm"
                Icon={Trash2}
                label={content.delete.label.value}
                onClick={() => setTermToDelete(row.original)}
              />
            )}
          </div>
        ),
    },
  ];

  const [columnVisibility] = useColumnVisibility(TABLE_ID);
  const table = useDataTable({
    data: filterGlossaryTerms(terms, search),
    columns,
    state: { columnVisibility },
    getRowId: ({ id, term }) => id ?? `configuration-${term}`,
  });

  /** Expands on hover in the toolbar, always shows its label when empty. */
  const renderAddButton = (isExpanding: boolean) =>
    canWrite && (
      <Button
        Icon={Plus}
        isExpanding={isExpanding}
        color="text"
        label={content.addTerm.value}
        onClick={() => openForm()}
      >
        {content.addTerm}
      </Button>
    );

  /** Imports the terms: offered on an empty glossary too. */
  const renderImportButton = (hasVisibleLabel: boolean) =>
    canWrite && (
      <ImportButton
        parseItem={parseTerm}
        importItems={(importedTerms) =>
          importGlossaryTerms(importedTerms, terms, {
            addTerm: glossaryAPI.addGlossaryTerm,
            updateTerm: glossaryAPI.updateGlossaryTerm,
          })
        }
        invalidateQueries={[['glossary']]}
        hasVisibleLabel={hasVisibleLabel}
      />
    );

  return (
    <div className="flex w-full flex-1 flex-col gap-6 text-sm text-text/80">
      {terms.length === 0 ? (
        <EmptyState
          glyph="book"
          title={content.emptyState.title}
          description={content.emptyState.description}
        >
          {renderImportButton(true)}
          {renderAddButton(false)}
        </EmptyState>
      ) : (
        <>
          <ListToolbar
            search={{
              name: 'glossary',
              placeholder: content.searchPlaceholder.value,
              value: search,
              onChange: (event) => setSearch(event.target.value),
            }}
            tools={
              <TableColumnsMenu
                tableId={TABLE_ID}
                labels={{
                  term: content.columns.term,
                  translations: content.columns.translations,
                  source: content.columns.source,
                }}
                requiredColumnId="term"
              />
            }
            actions={
              <>
                <ExportButton
                  fileName="glossary"
                  hasFilters={Boolean(search.trim())}
                  formatItem={toPortableTerm}
                  getItems={({ isFiltered }) =>
                    isFiltered ? filterGlossaryTerms(terms, search) : terms
                  }
                />
                {renderImportButton(false)}
                {renderAddButton(true)}
              </>
            }
          />
          <DictionaryTable
            tableId={TABLE_ID}
            table={table}
            isPending={false}
            emptyState={
              <NoResults
                title={content.noTermsFound}
                onReset={() => setSearch('')}
              />
            }
          />
        </>
      )}

      <Modal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title={editedTerm ? content.editTerm : content.addTerm}
        padding="md"
        size="xl"
      >
        {isFormOpen && (
          <GlossaryTermForm
            term={editedTerm}
            onSaved={() => setIsFormOpen(false)}
          />
        )}
      </Modal>
      <DeleteGlossaryTermModal
        term={termToDelete}
        onClose={() => setTermToDelete(null)}
      />
    </div>
  );
};
