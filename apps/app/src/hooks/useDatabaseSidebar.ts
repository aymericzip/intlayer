import { useScopedSidebarEntries } from './useScopedSidebarEntries';

/** Recent and pinned tables share the dashboard's project-scoped storage. */
export const useDatabaseSidebar = () =>
  useScopedSidebarEntries({
    pinnedStorageKey: 'intlayer:pinned-database-tables',
    recentStorageKey: 'intlayer:recent-database-tables',
  });
