import type {
  AuditDataList,
  AuditEvent,
  DomainData,
} from '@intlayer/backend-contract/scan';

/** Identifier of a check, without the URL that suffixes its streamed key. */
export type ScanCheckId = AuditDataList<''>;

/** Status and details of a check, as streamed by the backend. */
export type ScanCheckResult = Pick<AuditEvent, 'status' | 'data'>;

export type ScanChecks = Partial<Record<ScanCheckId, ScanCheckResult>>;

/** What a scan found on a page. */
export type ScanResult = {
  url: string;
  /** Score out of 100 of the checks received so far. */
  score: number;
  /** Metadata, routing and stack of the page. */
  site?: Partial<DomainData>;
  checks: ScanChecks;
  /** ISO date of the scan when it was replayed from the one-hour cache. */
  cachedAt?: string;
};

/** Progress of a running scan. */
export type ScanProgress = {
  /** From 0 to 100. */
  percent: number;
  /** Current step, as sent by the backend. */
  message?: string;
};
