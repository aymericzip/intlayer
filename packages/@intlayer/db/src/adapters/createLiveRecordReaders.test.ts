import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  mock,
  setSystemTime,
  vi,
} from 'bun:test';
import type { RecordReaders } from './createRecordReaders';

mock.module('@intlayer/core/live', () => ({
  getLiveSyncBaseURL: () => '/_intlayer',
  LIVE_DATABASE_HEADER: 'X-Intlayer-Database',
}));

const { createLiveRecordReaders } = await import('./createLiveRecordReaders');

const originalFetch = globalThis.fetch;
const fetchLive = vi.fn();
const backendReaders = {
  getRecord: vi.fn(async () => null),
  queryRecords: vi.fn(async () => ({ data: [], nextCursor: null })),
} as unknown as RecordReaders & {
  getRecord: ReturnType<typeof vi.fn>;
};

const answerLive = (status: number, isLive = true) =>
  fetchLive.mockImplementation(
    async () =>
      new Response(
        JSON.stringify(
          status === 200
            ? { success: true, data: null }
            : { success: false, error: { code: 'TABLE_NOT_FOUND' } }
        ),
        { status, headers: isLive ? { 'X-Intlayer-Database': 'miss' } : {} }
      )
  );

const readPost = (readers: RecordReaders) =>
  readers.getRecord('blogPost', 'post_1' as never, {} as never);

describe('createLiveRecordReaders', () => {
  beforeEach(() => {
    fetchLive.mockReset();
    backendReaders.getRecord.mockClear();
    globalThis.fetch = fetchLive as unknown as typeof fetch;
  });
  afterEach(() => {
    globalThis.fetch = originalFetch;
    setSystemTime();
  });

  it('reads through intlayer live', async () => {
    answerLive(200);
    await readPost(createLiveRecordReaders(backendReaders, async () => false));

    expect(fetchLive.mock.calls[0]?.[0]).toStartWith(
      '/_intlayer/api/public/database/blogPost/records/post_1'
    );
    expect(backendReaders.getRecord).not.toHaveBeenCalled();
  });

  it('reads the backend for a signed-in user', async () => {
    await readPost(createLiveRecordReaders(backendReaders, async () => true));

    expect(fetchLive).not.toHaveBeenCalled();
    expect(backendReaders.getRecord).toHaveBeenCalledTimes(1);
  });

  it('falls back to the backend for a minute when another server answers', async () => {
    const readers = createLiveRecordReaders(backendReaders, async () => false);
    answerLive(200, false);
    await readPost(readers);
    await readPost(readers);
    expect(fetchLive).toHaveBeenCalledTimes(1);
    expect(backendReaders.getRecord).toHaveBeenCalledTimes(2);

    setSystemTime(Date.now() + 61_000);
    answerLive(200);
    await readPost(readers);
    expect(fetchLive).toHaveBeenCalledTimes(2);
    expect(backendReaders.getRecord).toHaveBeenCalledTimes(2);
  });

  it('raises the error of the backend answered by intlayer live', async () => {
    answerLive(404);

    await expect(
      readPost(createLiveRecordReaders(backendReaders, async () => false))
    ).rejects.toMatchObject({ code: 'TABLE_NOT_FOUND' });
    expect(backendReaders.getRecord).not.toHaveBeenCalled();
  });
});
