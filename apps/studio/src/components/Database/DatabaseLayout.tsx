import { useGetDatabaseTables } from '@intlayer/design-system/api';
import {
  App_Dashboard,
  App_Dashboard_Database_Path,
  getAppDatabaseTableRoute,
  getAppDatabaseTableSchemaRoute,
  getAppDatabaseTableSettingsRoute,
} from '@intlayer/design-system/routes';
import { formatFieldLabel } from '@intlayer/design-system/utils';
import { LayoutGrid, Table2, Settings2, Network, Rows3 } from 'lucide-react';
import { type FC, type ReactNode, useEffect } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { AuthenticationBarrier } from '#components/Auth/AuthenticationBarrier/AuthenticationBarrier';
import { DashboardContentLayout } from '#components/Dashboard/DashboardContentLayout';
import { Link } from '#components/Link/Link';
import { useDatabaseSidebar } from '#hooks/useDatabaseSidebar';
import { DATABASE_SECTION_SKELETONS, TabsSkeleton } from './DatabaseSkeletons';
import { DatabaseAccessDenied } from './DatabaseStates';
import { DatabaseTabs, databaseTabClassName } from './DatabaseTabs';
import { useDatabaseSession } from './useDatabaseSession';

export type DatabaseSection = 'tables' | 'records' | 'schema' | 'settings';

type DatabaseLayoutProps = {
  table?: string;
  section: DatabaseSection;
  /**
   * `list`: spacing of the dictionary list, the content handling its own
   * horizontal padding (toolbar and table at `px-10`).
   */
  layout?: 'page' | 'list';
  children: ReactNode;
};

/** Table shortcuts stay in place when switching between data, schema and settings. */
const DatabaseNavigation: FC<
  Pick<DatabaseLayoutProps, 'table' | 'section'>
> = ({ table, section }) => {
  const { navigation } = useIntlayer('database-common');
  const { data } = useGetDatabaseTables();
  const { trackVisit } = useDatabaseSidebar();
  const tables = data?.data?.tables ?? [];
  const names = tables
    .filter((item) => item.status !== 'archived' || item.name === table)
    .map((item) => item.name);
  if (table && !names.includes(table)) names.unshift(table);
  const isKnown = tables.some((item) => item.name === table);
  useEffect(() => {
    if (table && isKnown) trackVisit(table);
  }, [table, isKnown, trackVisit]);

  if (!names.length) return null;
  const sections = table
    ? [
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
      ]
    : [];

  return (
    <nav
      aria-label={navigation.label.value}
      className="flex min-w-0 flex-col gap-5"
    >
      <DatabaseTabs
        label={navigation.allTables.value}
        selected={
          table ? getAppDatabaseTableRoute(table) : App_Dashboard_Database_Path
        }
        className="border-b border-neutral/20 pb-4"
        tabs={[
          <Link
            key={App_Dashboard_Database_Path}
            to={App_Dashboard_Database_Path}
            label={navigation.allTables.value}
            color="text"
            variant="invisible-link"
            className={databaseTabClassName}
          >
            <LayoutGrid className="size-4" aria-hidden />
            {navigation.allTables}
          </Link>,
          ...names.map((name) => (
            <Link
              key={getAppDatabaseTableRoute(name)}
              to={getAppDatabaseTableRoute(name)}
              label={formatFieldLabel(name)}
              color="text"
              variant="invisible-link"
              className={databaseTabClassName}
            >
              <Table2 className="size-4" aria-hidden />
              <span dir="ltr" title={name}>
                {formatFieldLabel(name)}
              </span>
            </Link>
          )),
        ]}
      />
      {table && (
        <DatabaseTabs
          label={formatFieldLabel(table)}
          selected={section}
          tabs={sections.map(({ key, label, to, Icon }) => (
            <Link
              key={key}
              to={to}
              search={(previous) => ({
                ...previous,
                field: undefined,
                tab: undefined,
              })}
              label={label}
              color="text"
              variant="invisible-link"
              className={databaseTabClassName}
            >
              <Icon className="size-4" aria-hidden />
              {label}
            </Link>
          ))}
        />
      )}
    </nav>
  );
};

/** The dashboard navbar owns the environment picker. */
export const DatabaseLayout: FC<DatabaseLayoutProps> = ({
  table,
  section,
  layout = 'page',
  children,
}) => {
  const { locale } = useLocale();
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
    const navigation = isSessionLoading ? (
      <div className="border-b border-neutral/20 pb-4">
        <TabsSkeleton />
      </div>
    ) : (
      <DatabaseNavigation table={table} section={section} />
    );
    const content = isSessionLoading ? <SectionSkeleton /> : children;

    if (layout === 'list') {
      return (
        <div className="flex w-full min-w-0 flex-1 shrink-0 flex-col gap-6 py-4">
          <div className="px-10">{navigation}</div>
          {content}
        </div>
      );
    }

    return (
      <div className="flex w-full min-w-0 flex-1 shrink-0 flex-col gap-5 px-4 py-5 md:px-10">
        {navigation}
        {content}
      </div>
    );
  };

  return (
    <AuthenticationBarrier
      accessRule={['authenticated', 'project-required']}
      locale={locale}
      redirectionRoute={App_Dashboard}
    >
      <DashboardContentLayout title={title}>
        {renderContent()}
      </DashboardContentLayout>
    </AuthenticationBarrier>
  );
};
