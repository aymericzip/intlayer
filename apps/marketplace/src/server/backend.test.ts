import { afterAll, beforeEach, describe, expect, it, spyOn } from 'bun:test';
import { getSessionUser } from './backend';

const fetchSpy = spyOn(globalThis, 'fetch');

const createRequest = (cookie: string): Request =>
  new Request('http://localhost/api/missions', { headers: { cookie } });

const createSessionResponse = (): Response =>
  Response.json({ user: { id: 'user-1', name: 'Ada' } });

describe('getSessionUser', () => {
  beforeEach(() => {
    fetchSpy.mockReset();
  });

  afterAll(() => {
    fetchSpy.mockRestore();
  });

  it('asks the backend once for the same session', async () => {
    fetchSpy.mockImplementation((async () =>
      createSessionResponse()) as unknown as typeof fetch);
    const request = createRequest('session=cached');

    expect((await getSessionUser(request))?.id).toBe('user-1');
    expect((await getSessionUser(request))?.id).toBe('user-1');
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it('does not keep a visitor signed out after a failed lookup', async () => {
    fetchSpy
      .mockResolvedValueOnce(new Response(null, { status: 502 }))
      .mockRejectedValueOnce(new Error('connection refused'))
      .mockResolvedValueOnce(createSessionResponse());
    const request = createRequest('session=failing');

    expect(await getSessionUser(request)).toBeNull();
    expect(await getSessionUser(request)).toBeNull();
    expect((await getSessionUser(request))?.id).toBe('user-1');
  });
});
