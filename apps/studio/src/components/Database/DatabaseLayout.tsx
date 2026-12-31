import { useGetDatabaseTables } from '@intlayer/design-system/api';
import {
  ArrowLeft,
  Settings2,
  Network,
  Rows3,
} from '@intlayer/design-system/icons';
import { PopoverHint } from '@intlayer/design-system/popover';
import {
  App_Dashboard_Database_Path,
  getAppDatabaseTableRoute,
  getAppDatabaseTableSchemaRoute,
  getAppDatabaseTableSettingsRoute,
} from '@intlayer/design-system/routes';
import { cn, formatFieldLabel } from '@intlayer/design-system/utils';
import { type FC, type ReactNode, useEffect } from 'react';
import { useIntlayer } from 'react-intlayer';
import { DashboardContentLayout } from '#components/Dashboard/DashboardContentLayout';
import { SidebarPinButton } from '#components/Dashboard/SidebarPinButton/SidebarPinButton';
import { Link } from '#components/Link/Link';
import { useDatabaseSidebar } from '#hooks/useDatabaseSidebar';
import { DATABASE_SECTION_SKELETONS, TabsSkeleton } from './DatabaseSkeletons';
import { DatabaseAccessDenied } from './DatabaseStates';
import { DatabaseTabs } from './DatabaseTabs';
import { useDatabaseSession } from './useDatabaseSession';

export type DatabaseSection = 'tables' | 'records' | 'schema' | 'settings';

type DatabaseLayoutProps = {
  table?: string;
  section: DatabaseSection;
  /** The page shows one record of the table. */
  isRecord?: boolean;
  /**
   * `list`: the content handles its own horizontal padding (toolbar and table
   * at `px-4 md:px-10`).
   */
  layout?: 'page' | 'list';
  children: ReactNode;
};

const tableTabClassName =
  'inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-md px-3 py-3 text-sm font-medium whitespace-nowrap';

/** Leaves out what only concerns the record form. */
const keepListSearch = <Search extends object>(previous: Search) => ({
  ...previous,
  field: undefined,
  fieldLocale: undefined,
  tab: undefined,
});

/**
 * Top bar of a table, the same as the one of a dictionary: back, sections and
 * pin. The tables themselves are listed in the sidebar.
 */
const TableNavigation: FC<
  Required<Pick<DatabaseLayoutProps, 'table' | 'section'>> &
    Pick<DatabaseLayoutProps, 'isRecord'>
> = ({ table, section, isRecord = false }) => {
  const { navigation } = useIntlayer('database-common');
  const { data } = useGetDatabaseTables();
  const { trackVisit, pin, unpin, isPinned } = useDatabaseSidebar();
  const isKnown = data?.data?.tables.some((item) => item.name === table);

  useEffect(() => {
    if (isKnown) trackVisit(table);
  }, [table, isKnown, trackVisit]);

  const sections = [
    {
      key: 'records',
      label: navigation.records.value,
      to: getAppDatabaseTableRoute(table),
      Icon: Rows3,
    },
    {
      key: 'schema',
      label: navigation.schema.value,
      to: getAppDatabaseTableSchemaRoute(table),
      Icon: Network,
    },
    {
      key: 'settings',
      label: navigation.settings.value,
      to: getAppDatabaseTableSettingsRoute(table),
      Icon: Settings2,
    },
  ];
  const backLabel = isRecord ? navigation.records : navigation.allTables;

  return (
    <nav
      aria-label={navigation.label.value}
      className="flex shrink-0 items-center gap-x-4 border-b border-neutral/20 px-4"
    >
      <PopoverHint hint={backLabel} className="shrink-0">
        <Link
          to={
            isRecord
              ? getAppDatabaseTableRoute(table)
              : App_Dashboard_Database_Path
          }
          // Goes back to the list as it was filtered
          search={isRecord ? keepListSearch : undefined}
          label={backLabel.value}
          variant="hoverable"
          color="text"
          className="shrink-0 rtl-mirror-icons p-2"
        >
          <ArrowLeft className="size-4" aria-hidden />
        </Link>
      </PopoverHint>
      <DatabaseTabs
        label={formatFieldLabel(table)}
        selected={section}
        indicator="underline"
        tabs={sections.map(({ key, label, to, Icon }) => (
          <Link
            key={key}
            to={to}
            search={keepListSearch}
            label={label}
            color="text"
            variant="invisible-link"
            className={tableTabClassName}
          >
            <Icon className="size-4" aria-hidden />
            {label}
          </Link>
        ))}
      />
      {/* The page of a record pins the record instead */}
      {!isRecord && (
        <div className="ms-auto">
          <SidebarPinButton
            identifier={table}
            isPinned={isPinned(table)}
            onPin={() => pin(table)}
            onUnpin={() => unpin(table)}
          />
        </div>
      )}
    </nav>
  );
};

/** The dashboard navbar owns the environment picker. */
export const DatabaseLayout: FC<DatabaseLayoutProps> = ({
  table,
  section,
  isRecord,
  layout = 'page',
  children,
}) => {
  const { title } = useIntlayer('database-tables-page');
  const { can, isSessionLoading } = useDatabaseSession();

  /*
   * `shrink-0`: the dashboard frame is `min-h-0` for pages scrolling inside
   * (dictionary list). Database pages scroll the whole frame instead, so the
   * content keeps its height (and bottom padding), at least the visible one.
   */
  const renderContent = () => {
    if (!isSessionLoading && !can('databaseSchema:read')) {
      return <DatabaseAccessDenied />;
    }

    const SectionSkeleton = DATABASE_SECTION_SKELETONS[section];
    const navigation =
      table &&
      (isSessionLoading ? (
        <div className="border-b border-neutral/20 px-4 py-1">
          <TabsSkeleton tabCount={3} />
        </div>
      ) : (
        <TableNavigation table={table} section={section} isRecord={isRecord} />
      ));
    const content = isSessionLoading ? <SectionSkeleton /> : children;

    return (
      <div className="flex w-full min-w-0 flex-1 shrink-0 flex-col">
        {navigation}
        <div
          className={cn(
            'flex w-full min-w-0 flex-1 flex-col pt-4',
            layout === 'page' && 'px-4 md:px-10',
            // The bottom bar of a record touches the end of the page
            !isRecord && 'pb-4'
          )}
        >
          {content}
        </div>
      </div>
    );
  };

  return (
    <DashboardContentLayout
      title={table ? <bdi dir="ltr">{formatFieldLabel(table)}</bdi> : title}
      help="database"
    >
      {renderContent()}
    </DashboardContentLayout>
  );
};
