import { describe, expect, it } from 'bun:test';
import { formatLogDetails, formatLogLine } from './formatLogLine';

describe('formatLogLine', () => {
  const entry = { level: 'info', timestamp: '2026-12-21 14:47:36' };

  it('prints a message without details on one line', () => {
    expect(formatLogLine({ ...entry, message: 'Redis connected' })).toBe(
      '2026-12-21 14:47:36 info Redis connected'
    );
  });

  it('appends the details as single-line JSON', () => {
    expect(
      formatLogLine({ ...entry, message: 'Upload', size: 12, user: { id: 1 } })
    ).toBe('2026-12-21 14:47:36 info Upload {"size":12,"user":{"id":1}}');
  });

  it('prints the error stack below the line', () => {
    expect(
      formatLogLine({ ...entry, message: 'Failed', stack: 'Error: x\n  at y' })
    ).toBe('2026-12-21 14:47:36 info Failed\nError: x\n  at y');
  });
});

describe('formatLogDetails', () => {
  it('leaves out empty values but keeps falsy ones that carry a meaning', () => {
    expect(
      formatLogDetails({ a: undefined, b: null, c: '', d: 0, e: false })
    ).toBe('{"d":0,"e":false}');
    expect(formatLogDetails({ a: undefined })).toBe('');
  });

  it('does not throw on circular values', () => {
    const circular: Record<string, unknown> = {};
    circular.self = circular;

    expect(formatLogDetails(circular)).toBe('{self: [object Object]}');
  });
});
