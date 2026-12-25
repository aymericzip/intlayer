import { describe, expect, it } from 'bun:test';
import {
  applyAuditEvent,
  completeAuditScan,
  initialAuditScanState,
} from './auditScanState';

const scanningState = { ...initialAuditScanState, isScanning: true };

describe('completeAuditScan', () => {
  it('keeps a scan that reached its last step', () => {
    const state = completeAuditScan(
      applyAuditEvent(scanningState, { progress: 100, score: 72 })
    );

    expect(state).toMatchObject({ isDone: true, isScanning: false });
    expect(state.error).toBeNull();
  });

  it('reports a stream cut before the last step', () => {
    const state = completeAuditScan(
      applyAuditEvent(scanningState, { progress: 10 })
    );

    expect(state).toMatchObject({ isDone: false, isScanning: false });
    expect(state.error).toContain('before the end');
  });

  it('keeps the error sent by the backend', () => {
    const state = completeAuditScan(
      applyAuditEvent(scanningState, { globalError: 'HTTP 404' })
    );

    expect(state.error).toBe('HTTP 404');
  });
});
