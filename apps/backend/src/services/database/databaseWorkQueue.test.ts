import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import {
  type DatabaseWork,
  enqueueDatabaseWork,
  setDatabaseWorkProcessor,
} from './databaseWorkQueue';
import { withPendingTranslationsFlag } from './recordStore';

const autoFill: DatabaseWork = {
  kind: 'autoFill',
  projectId: 'project-1',
  environmentId: null,
  table: 'post',
  requestedById: 'user-1',
};

describe('enqueueDatabaseWork without Redis', () => {
  const processor = vi.fn(async () => undefined);

  beforeEach(() => {
    vi.stubEnv('REDIS_URL', '');
    vi.useFakeTimers();
    processor.mockClear();
    setDatabaseWorkProcessor(processor);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
  });

  it('runs the work after its delay, once per dedupe key', async () => {
    await enqueueDatabaseWork(autoFill, { dedupeKey: 'post', delay: 3_000 });
    await enqueueDatabaseWork(autoFill, { dedupeKey: 'post', delay: 3_000 });

    expect(processor).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(3_000);

    expect(processor).toHaveBeenCalledTimes(1);
    expect(processor).toHaveBeenCalledWith(autoFill);

    // The key is free again once the work started
    await enqueueDatabaseWork(autoFill, { dedupeKey: 'post' });
    await vi.advanceTimersByTimeAsync(0);

    expect(processor).toHaveBeenCalledTimes(2);
  });
});

describe('withPendingTranslationsFlag', () => {
  it('flags the records with a translation waiting for Auto-fill', () => {
    expect(
      withPendingTranslationsFlag({
        translations: { title: { fr: { status: 'pending', updatedAt: '' } } },
      }).hasPendingTranslations
    ).toBe(true);
    expect(
      withPendingTranslationsFlag({
        translations: { title: { fr: { status: 'auto', updatedAt: '' } } },
      }).hasPendingTranslations
    ).toBe(false);
    expect(withPendingTranslationsFlag({ schemaValid: true })).toEqual({
      schemaValid: true,
    });
  });
});
