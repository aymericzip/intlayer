import type { LiveState } from '@intlayer/core/live';
import { useEffect, useRef, useState } from 'preact/hooks';
import { getLiveChanges } from './getLiveChanges';
import {
  type LiveStateAnswer,
  waitForLiveStateInPage,
} from './waitForLiveStateInPage';

/** Longest wait for the first state, before the live server is reported. */
const CONNECTION_TIMEOUT_MS = 8_000;

/** Duration of one stream, opened again until the user stops. */
const WATCH_TIMEOUT_MS = 25_000;

/** Attempts after a lost stream (page reload, new deployment). */
const MAX_RECONNECTIONS = 5;

const RECONNECTION_DELAY_MS = 1_000;

export type LiveServerState =
  | { step: 'idle' | 'connecting' | 'failed' | 'notFound' | 'streamBlocked' }
  | {
      step: 'connected';
      liveState: LiveState;
      /** What the last change touched, empty until one is received. */
      changedKeys: string[];
    };

export type LiveServer = {
  state: LiveServerState;
  /** Connects to the live server of the page, then follows its changes. */
  start: () => Promise<void>;
  stop: () => void;
};

const waitForLiveState = async (
  tabId: number,
  knownTag: string | null,
  configuredUrl: string | null
): Promise<LiveStateAnswer | null> => {
  try {
    const [injectionResult] = await chrome.scripting.executeScript({
      target: { tabId },
      world: 'ISOLATED',
      func: waitForLiveStateInPage,
      args: [
        knownTag,
        knownTag === null ? CONNECTION_TIMEOUT_MS : WATCH_TIMEOUT_MS,
        configuredUrl,
      ],
    });

    return injectionResult?.result ?? null;
  } catch {
    // The page was reloaded or closed, or its access was lost
    return null;
  }
};

/**
 * Tests `intlayer live` on the inspected page: reads its state, then receives
 * the changes made in Studio as the page does.
 *
 * @param configuredUrl - `liveContent.url`, `null` for the origin of the page.
 */
export const useLiveServer = (
  tabId: number | null,
  configuredUrl: string | null
): LiveServer => {
  const [state, setState] = useState<LiveServerState>({ step: 'idle' });
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => () => abortControllerRef.current?.abort(), []);

  const start = async (): Promise<void> => {
    if (tabId === null) return;

    abortControllerRef.current?.abort();
    const abortController = new AbortController();
    abortControllerRef.current = abortController;
    setState({ step: 'connecting' });

    let knownTag: string | null = null;
    let liveState: LiveState | null = null;
    let changedKeys: string[] = [];
    let reconnectionCount = 0;

    while (!abortController.signal.aborted) {
      const answer = await waitForLiveState(tabId, knownTag, configuredUrl);

      if (abortController.signal.aborted) return;

      if (answer?.status === 'received') {
        const newChanges = liveState
          ? getLiveChanges(liveState, answer.state)
          : [];
        // Another tag for the same state: the last change stays shown
        if (newChanges.length > 0) changedKeys = newChanges;
        knownTag = answer.tag;
        liveState = answer.state;
        reconnectionCount = 0;
        setState({ step: 'connected', liveState, changedKeys });
        continue;
      }

      if (answer?.status === 'unchanged') {
        reconnectionCount = 0;
        continue;
      }

      // Never connected: nothing to wait for
      if (!liveState || reconnectionCount >= MAX_RECONNECTIONS) {
        setState({ step: answer?.status ?? 'failed' });
        return;
      }

      reconnectionCount += 1;
      await new Promise((resolve) =>
        setTimeout(resolve, RECONNECTION_DELAY_MS)
      );
    }
  };

  const stop = (): void => {
    abortControllerRef.current?.abort();
    setState({ step: 'idle' });
  };

  return { state, start, stop };
};
