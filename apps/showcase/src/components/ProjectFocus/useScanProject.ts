import { useEffect, useRef, useState } from 'react';
import { useTracker } from 'react-intlayer/analytics';
import type { ScanStep, ShowcaseProject } from '#/utils/projectActions/types';

export const useScanProject = () => {
  const { track } = useTracker();
  const [scanStep, setScanStep] = useState<ScanStep | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);
  const [scannedProject, setScannedProject] = useState<ShowcaseProject | null>(
    null
  );
  const abortControllerRef = useRef<AbortController | null>(null);

  // A rescan nobody waits for anymore leaves the listed project as it was.
  useEffect(() => () => abortControllerRef.current?.abort(), []);

  const scanProject = async (projectId: string) => {
    setScanStep('SCANNING_START');
    setScanError(null);
    setScannedProject(null);
    abortControllerRef.current = new AbortController();

    try {
      const response = await fetch(`/api/projects/${projectId}/scan`, {
        headers: { Accept: 'text/event-stream' },
        signal: abortControllerRef.current.signal,
        credentials: 'include',
      });

      if (!response.ok || !response.body) {
        const result = await response.json().catch(() => ({}));
        setScanError(result?.error?.message ?? 'Scan request failed');
        setScanStep('ERROR');
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          try {
            const msg = JSON.parse(line.slice(6)) as {
              step: ScanStep;
              message?: string;
              project?: ShowcaseProject;
            };

            if (msg.step) setScanStep(msg.step);

            if (msg.step === 'ERROR') {
              setScanError(msg.message ?? 'Scan failed');
              return;
            }

            if (msg.step === 'SUCCESS' && msg.project) {
              setScannedProject(msg.project);
              track('showcase_project_scanned');
            }
          } catch {
            // ignore malformed SSE lines
          }
        }
      }
    } catch (error) {
      if ((error as Error).name === 'AbortError') return;
      setScanError((error as Error).message ?? 'Scan failed');
      setScanStep('ERROR');
    }
  };

  const cancelScan = () => {
    abortControllerRef.current?.abort();
    setScanStep(null);
    setScanError(null);
  };

  const resetScan = () => {
    setScanStep(null);
    setScanError(null);
  };

  return {
    scanStep,
    scanError,
    scannedProject,
    scanProject,
    cancelScan,
    resetScan,
  };
};
