import type { SiteScope } from '@intlayer/api/siteFeatures';
import { useEffect, useRef, useState } from 'preact/hooks';
import { getStudioAPI } from '../features/studioAPI';
import { getLivePathSteps, type LivePathStep } from './getLivePathSteps';
import { readLiveHealthInPage } from './readLiveHealthInPage';

/** Longest wait for the check to reach the page. */
const CHECK_TIMEOUT_MS = 5_000;

export type LivePathCheckState =
  | { step: 'idle' | 'checking' | 'failed' }
  | {
      step: 'done';
      path: LivePathStep[];
      /** Base URL of the live routes the page uses. */
      liveUrl: string;
    };

export type LivePathCheckOptions = {
  tabId: number | null;
  pageUrl: string;
  backendUrl: string;
  scope: SiteScope;
  /** `liveContent.url` of the project. */
  liveContentURL: string | null;
};

/**
 * Follows a check id from Studio to the inspected page. Studio makes the id and
 * sends it to the live servers of the project only: finding it on the page
 * proves that the changes of this project reach this site.
 */
export const useLivePathCheck = ({
  tabId,
  pageUrl,
  backendUrl,
  scope,
  liveContentURL,
}: LivePathCheckOptions): {
  state: LivePathCheckState;
  run: () => Promise<void>;
} => {
  const [state, setState] = useState<LivePathCheckState>({ step: 'idle' });
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => () => abortControllerRef.current?.abort(), []);

  const run = async (): Promise<void> => {
    if (tabId === null) return;

    abortControllerRef.current?.abort();
    const { signal } = (abortControllerRef.current = new AbortController());
    setState({ step: 'checking' });

    try {
      const { data: liveCheck } = await getStudioAPI(backendUrl).startLiveCheck(
        scope,
        { signal }
      );
      if (!liveCheck) throw new Error('The live check returned no data');

      const [injectionResult] = await chrome.scripting.executeScript({
        target: { tabId },
        world: 'ISOLATED',
        func: readLiveHealthInPage,
        args: [liveContentURL, liveCheck.checkId, CHECK_TIMEOUT_MS],
      });
      const answer = injectionResult?.result;
      if (!answer) throw new Error('The page did not answer');

      if (!signal.aborted) {
        setState({
          step: 'done',
          path: getLivePathSteps({ pageUrl, answer, ...liveCheck }),
          liveUrl: answer.liveUrl,
        });
      }
    } catch {
      if (!signal.aborted) setState({ step: 'failed' });
    }
  };

  return { state, run };
};
