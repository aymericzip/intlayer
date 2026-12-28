'use client';

import { useEffect, useRef } from 'react';

/** Delay between two probes of a disconnected application. */
export const FRAME_RECONNECTION_INTERVAL_MS = 3_000;

/**
 * Delay before reloading a frame whose application answers but does not
 * connect, so the connection error stays readable between two attempts.
 */
export const FRAME_RETRY_DELAY_MS = 15_000;

/**
 * Whether the application answers. `no-cors` resolves on any HTTP answer and
 * only rejects on a network failure: the editor origin is rarely in the
 * application's CORS allowlist.
 */
export const isApplicationReachable = (
  applicationURL: string
): Promise<boolean> =>
  fetch(applicationURL, { method: 'HEAD', mode: 'no-cors', cache: 'no-store' })
    .then(() => true)
    .catch(() => false);

export type FrameReconnectionOptions = {
  applicationURL: string | undefined;
  /** The frame lost (or never got) its connection to the editor. */
  isDisconnected: boolean;
  /** Reloads the application frame. */
  reloadFrame: () => void;
  intervalMs?: number;
  retryDelayMs?: number;
};

/**
 * Reconnects a disconnected application frame: the frame is reloaded as soon
 * as the application answers again after being unreachable (e.g. its dev
 * server restarted), otherwise every `retryDelayMs` while it stays
 * disconnected.
 */
export const useFrameReconnection = ({
  applicationURL,
  isDisconnected,
  reloadFrame,
  intervalMs = FRAME_RECONNECTION_INTERVAL_MS,
  retryDelayMs = FRAME_RETRY_DELAY_MS,
}: FrameReconnectionOptions): void => {
  const reloadFrameRef = useRef(reloadFrame);
  reloadFrameRef.current = reloadFrame;

  useEffect(() => {
    if (!isDisconnected || !applicationURL) return;

    let isCancelled = false;
    let wasUnreachable = false;
    let lastAttemptAt = Date.now();

    const probe = async () => {
      const isReachable = await isApplicationReachable(applicationURL);

      if (isCancelled) return;

      if (!isReachable) {
        wasUnreachable = true;
        return;
      }

      const isRetryDue = Date.now() - lastAttemptAt >= retryDelayMs;

      if (!wasUnreachable && !isRetryDue) return;

      wasUnreachable = false;
      lastAttemptAt = Date.now();
      reloadFrameRef.current();
    };

    void probe();
    const interval = setInterval(() => void probe(), intervalMs);

    return () => {
      isCancelled = true;
      clearInterval(interval);
    };
  }, [applicationURL, isDisconnected, intervalMs, retryDelayMs]);
};
