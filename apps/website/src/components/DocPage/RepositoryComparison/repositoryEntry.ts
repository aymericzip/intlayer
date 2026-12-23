import { isKnownLib } from '~/components/I18nBenchmark/constants';
import type { NamedSeries } from '~/utils/monthlySeries';
import type { HistoryEntry } from './HistoryChart';

/** Entry of a repository: `next-intl` if known, else the full `owner/name`. */
export const toRepositoryEntry = (history: NamedSeries): HistoryEntry => {
  const name = history.name.split('/').pop() ?? history.name;
  const libraryId = isKnownLib(name) ? name : history.name;

  return { ...history, label: libraryId, libraryId };
};
