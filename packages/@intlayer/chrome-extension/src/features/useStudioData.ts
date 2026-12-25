import type { SiteScope } from '@intlayer/api/siteFeatures';
import { useEffect, useState } from 'preact/hooks';
import { getStudioAPI } from './studioAPI';

type StudioAPI = ReturnType<typeof getStudioAPI>;

/** Requests of the API reading a list of a project environment. */
type StudioListRequest =
  | 'getSiteFlags'
  | 'getSiteExperiments'
  | 'getSiteTables';

type StudioListData<Request extends StudioListRequest> = NonNullable<
  Awaited<ReturnType<StudioAPI[Request]>>['data']
>;

export type StudioDataState<Data> =
  | { step: 'idle' | 'loading' | 'failed' }
  | { step: 'ready'; data: Data };

/**
 * Reads a list of a project environment once it is opened.
 *
 * @param request - Request to send.
 * @param options.isEnabled - Whether the user opened the list.
 * @returns The state, a way to change its data, and one to read it again.
 */
export const useStudioData = <Request extends StudioListRequest>(
  request: Request,
  {
    backendUrl,
    scope: { projectId, environmentId },
    isEnabled,
  }: { backendUrl: string; scope: SiteScope; isEnabled: boolean }
): {
  state: StudioDataState<StudioListData<Request>>;
  updateData: (
    update: (data: StudioListData<Request>) => StudioListData<Request>
  ) => void;
  reload: () => void;
} => {
  const [state, setState] = useState<StudioDataState<StudioListData<Request>>>({
    step: 'idle',
  });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!isEnabled) return;

    const abortController = new AbortController();
    const { signal } = abortController;
    setState({ step: 'loading' });

    getStudioAPI(backendUrl)
      [request]({ projectId, environmentId }, { signal })
      .then(({ data }) => {
        if (signal.aborted) return;
        setState(
          data
            ? { step: 'ready', data: data as StudioListData<Request> }
            : { step: 'failed' }
        );
      })
      .catch(() => {
        if (!signal.aborted) setState({ step: 'failed' });
      });

    return () => abortController.abort();
  }, [request, backendUrl, projectId, environmentId, isEnabled, attempt]);

  return {
    state,
    updateData: (update) =>
      setState((current) =>
        current.step === 'ready'
          ? { step: 'ready', data: update(current.data) }
          : current
      ),
    reload: () => setAttempt((current) => current + 1),
  };
};
