'use client';

import { usePersistedStore } from '@hooks/usePersistedStore';
import { extractErrorMessage } from '@intlayer/config/client';
import { useEffect, useRef, useState } from 'react';
import { useAuditAPI } from '../../api/useIntlayerAPI';
import { applyScanEvent, isScanResult } from './scanResult';
import type { ScanProgress, ScanResult } from './types';

export type ScanOptions = {
  /** Bypasses the one-hour cache of the backend. */
  refresh?: boolean;
};

export type ScanError = {
  /**
   * `url`: the URL is invalid. `site`: the page could not be audited.
   * `request`: the scan did not run.
   */
  origin: 'url' | 'site' | 'request';
  message: string;
};

const INITIAL_PROGRESS: ScanProgress = { percent: 0 };

/**
 * Scans one page at a time. Only complete results are stored: a scan cancelled
 * or cut by a reload brings the previous one back. Leaving the page cancels the
 * running scan.
 *
 * @param storageKey - Where the last result is kept, one per scanned project.
 */
export const useSiteScan = (storageKey = 'site-scan-result') => {
  const auditAPI = useAuditAPI();
  const [storedResult, setStoredResult] = usePersistedStore<ScanResult | null>(
    storageKey,
    null
  );
  const [runningResult, setRunningResult] = useState<ScanResult | null>(null);
  const [progress, setProgress] = useState<ScanProgress | null>(null);
  const [error, setError] = useState<ScanError | null>(null);
  const controllerRef = useRef<AbortController | null>(null);

  // Nobody reads the result once the page is left: free the backend.
  useEffect(() => () => controllerRef.current?.abort(), []);

  const stop = () => {
    controllerRef.current?.abort();
    controllerRef.current = null;
    setRunningResult(null);
    setProgress(null);
  };

  /** Resolves with the result, or `null` when the scan failed or was stopped. */
  const scan = async (
    url: string,
    { refresh }: ScanOptions = {}
  ): Promise<ScanResult | null> => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;

    let result: ScanResult = { url, score: 0, checks: {} };
    let siteError: string | undefined;

    setError(null);
    setRunningResult(result);
    setProgress(INITIAL_PROGRESS);

    try {
      await auditAPI.scanUrl(
        {
          url,
          refresh,
          onMessage: (event) => {
            if (controller.signal.aborted) return;
            siteError = event.globalError ?? siteError;
            result = applyScanEvent(result, event);
            setRunningResult(result);
            setProgress((current) => ({
              percent: event.progress ?? current?.percent ?? 0,
              message: event.message ?? current?.message,
            }));
          },
        },
        { signal: controller.signal }
      );
    } catch (requestError) {
      if (controller.signal.aborted) return null;
      stop();
      setStoredResult(null);
      setError({
        origin: 'request',
        message: extractErrorMessage(requestError),
      });
      return null;
    }

    // Stopped, or replaced by a newer scan that owns the state now.
    if (controller.signal.aborted) return null;

    stop();

    if (siteError !== undefined) {
      setStoredResult(null);
      setError({ origin: 'site', message: siteError });
      return null;
    }

    setStoredResult(result);
    return result;
  };

  return {
    /** Result on screen: the running scan, else the last complete one. */
    result: runningResult ?? (isScanResult(storedResult) ? storedResult : null),
    progress,
    isScanning: progress !== null,
    error,
    scan,
    cancel: stop,
  };
};
