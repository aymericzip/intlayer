import { useQueries, useQuery } from '@tanstack/react-query';
import {
  fetchBenchmarkHistoryIndex,
  fetchLibraryTimeline,
} from './benchmarkData';
import type { FrameworkKey, LibInfo, LibraryTimeline } from './constants';

/**
 * Latest releases of each library on a framework, by library id.
 * Nothing is requested until `isEnabled`; libraries without history are absent.
 */
export const useLibraryTimelines = ({
  libraries,
  framework,
  isEnabled,
  staleTime,
}: {
  libraries: LibInfo[];
  framework: FrameworkKey;
  isEnabled: boolean;
  staleTime: number;
}): {
  timelines: Record<string, LibraryTimeline | undefined>;
  isError: boolean;
} => {
  const historyIndexQuery = useQuery({
    queryKey: ['benchmarkHistoryIndex'],
    queryFn: fetchBenchmarkHistoryIndex,
    staleTime,
    enabled: isEnabled,
  });

  const timelineReferences = libraries.flatMap(({ id }) => {
    const path =
      historyIndexQuery.data?.libs[id]?.timelines?.[framework]?.latest;

    return path ? [{ id, path }] : [];
  });

  const timelineQueries = useQueries({
    queries: timelineReferences.map(({ path }) => ({
      queryKey: ['benchmarkTimeline', path],
      queryFn: () => fetchLibraryTimeline(path),
      staleTime,
      enabled: isEnabled,
    })),
  });

  return {
    timelines: isEnabled
      ? Object.fromEntries(
          timelineReferences.map(({ id }, index) => [
            id,
            timelineQueries[index]?.data,
          ])
        )
      : {},
    isError:
      isEnabled &&
      (historyIndexQuery.isError ||
        timelineQueries.some(({ isError }) => isError)),
  };
};
