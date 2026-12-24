import { describe, expect, it, vi } from 'bun:test';

const JOB_ID = 'job-1';
const job = { _id: JOB_ID, status: 'running', save: async () => {} };
const page = {
  url: 'https://example.com/',
  status: 'pending',
  save: async () => {},
};
const auditSignals: AbortSignal[] = [];

vi.mock('@schemas/auditJob.schema', () => ({
  AuditJobStatus: {
    PENDING: 'pending',
    RUNNING: 'running',
    PAUSED: 'paused',
    CANCELLED: 'cancelled',
    COMPLETED: 'completed',
  },
  AuditJobModel: {
    findOne: () => ({
      sort: async () => (job.status === 'running' ? job : null),
    }),
    findById: async () => job,
    findByIdAndUpdate: async (_id: string, update: { status: string }) =>
      Object.assign(job, update),
  },
}));
vi.mock('@schemas/auditPage.schema', () => ({
  AuditPageStatus: {
    PENDING: 'pending',
    RUNNING: 'running',
    COMPLETED: 'completed',
    FAILED: 'failed',
  },
  AuditPageModel: { findOne: async () => page },
}));
vi.mock('./auditCache.service', () => ({
  getCachedAudit: async () => null,
  setCachedAudit: async () => {},
}));
vi.mock('./scannedHost.service', () => ({ saveAuditHostScan: async () => {} }));
vi.mock('./seoAudit.service', () => ({
  runSingleAudit: (
    _url: string,
    _onEvent: unknown,
    { signal }: { signal: AbortSignal }
  ) => {
    auditSignals.push(signal);
    return new Promise((_resolve, reject) => {
      signal.addEventListener('abort', () => reject(signal.reason));
    });
  },
}));

const { cancelAuditJob, processAuditJobs } =
  await import('./recursiveAudit.service');

describe('cancelAuditJob', () => {
  it('stops the page being audited, without marking it as failed', async () => {
    const processing = processAuditJobs();
    await vi.waitFor(() => expect(auditSignals).toHaveLength(1));

    await cancelAuditJob('another-job');
    job.status = 'running';
    expect(auditSignals[0]?.aborted).toBe(false);

    await cancelAuditJob(JOB_ID);
    await processing;

    expect(auditSignals[0]?.aborted).toBe(true);
    expect(page.status).toBe('pending');
    expect(auditSignals).toHaveLength(1);
  });
});
