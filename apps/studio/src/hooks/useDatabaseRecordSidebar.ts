import { useScopedSidebarEntries } from './useScopedSidebarEntries';
import { useSidebarItemLabels } from './useSidebarItemLabels';

/** Sidebar entry of a record: its table and its id, as in its URL. */
export const getRecordSidebarEntry = (
  table: string,
  recordId: string
): string => `${table}/${recordId}`;

/**
 * Pinned database records. Their titles are saved with them, so that the
 * sidebar shows them without loading each record.
 */
export const useDatabaseRecordSidebar = () => {
  const entries = useScopedSidebarEntries({
    pinnedStorageKey: 'intlayer:pinned-database-records',
    recentStorageKey: 'intlayer:recent-database-records',
  });
  const { labels: titles, renameItem: setTitle } = useSidebarItemLabels(
    'intlayer:database-record-titles'
  );

  return { ...entries, titles, setTitle };
};
