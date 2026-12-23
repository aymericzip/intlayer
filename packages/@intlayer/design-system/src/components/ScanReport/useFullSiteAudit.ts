'use client';

import type { GetRecursiveAuditStatusResult } from '@intlayer/api/audit';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { useAuditAPI } from '../../api/useIntlayerAPI';

const REFRESH_INTERVAL = 5000;

type AuditJobStatus = GetRecursiveAuditStatusResult['job']['status'];
type AuditJobAction = 'pause' | 'resume' | 'cancel';

const isRunningStatus = (status: AuditJobStatus | undefined): boolean =>
  status === undefined || status === 'pending' || status === 'running';

/**
 * Audits several pages of a site in the background. The state of the job only
 * comes from the backend.
 */
export const useFullSiteAudit = () => {
  const auditAPI = useAuditAPI();
  const [jobId, setJobId] = useState<string | null>(null);
  const activeJobIdRef = useRef<string | null>(null);

  const { data: audit, refetch } = useQuery({
    queryKey: ['audit-recursive-status', jobId],
    queryFn: ({ signal }) =>
      auditAPI.getRecursiveAuditStatus({ jobId: jobId ?? '' }, { signal }),
    enabled: jobId !== null,
    refetchInterval: ({ state }) =>
      isRunningStatus(state.data?.job.status) ? REFRESH_INTERVAL : false,
  });

  const { mutate: start, isPending: isStarting } = useMutation({
    mutationKey: ['audit-recursive-start'],
    mutationFn: (body: { url: string; urls: string[] }) =>
      auditAPI.startRecursiveAudit(body),
    onSuccess: ({ jobId: startedJobId }) => setJobId(startedJobId),
  });

  const { mutate: control, isPending: isControlling } = useMutation({
    mutationKey: ['audit-recursive-control'],
    mutationFn: (action: AuditJobAction) => {
      const params = { jobId: jobId ?? '' };
      if (action === 'pause') return auditAPI.pauseRecursiveAudit(params);
      if (action === 'resume') return auditAPI.resumeRecursiveAudit(params);
      return auditAPI.cancelRecursiveAudit(params);
    },
    onSuccess: () => refetch(),
  });

  const status = audit?.job.status;
  const isActive =
    jobId !== null && (isRunningStatus(status) || status === 'paused');

  useEffect(() => {
    activeJobIdRef.current = isActive ? jobId : null;
  }, [isActive, jobId]);

  // Nobody reads the results once the page is left: free the backend.
  useEffect(
    () => () => {
      if (!activeJobIdRef.current) return;
      auditAPI
        .cancelRecursiveAudit({ jobId: activeJobIdRef.current })
        .catch(() => undefined);
    },
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- on unmount only
    []
  );

  return {
    audit: jobId === null ? undefined : audit,
    isActive,
    isPaused: status === 'paused',
    isStarting,
    isControlling,
    start,
    control,
  };
};
