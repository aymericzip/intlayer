import { describe, expect, it } from 'bun:test';
import { createLiveHealthMonitor } from './liveHealth';

describe('createLiveHealthMonitor', () => {
  it('describes a standalone server before anything happens', async () => {
    expect(await createLiveHealthMonitor().getHealth()).toEqual({
      status: 'ok',
      mode: 'standalone',
      isStudioConnected: false,
      lastCheckId: null,
      isApplicationReachable: null,
      isReadByServer: false,
    });
  });

  it('follows the connection to Studio and its last check', async () => {
    const monitor = createLiveHealthMonitor();
    monitor.setStudioConnected(true);
    monitor.setLastCheckId('check-1');

    expect(await monitor.getHealth()).toMatchObject({
      isStudioConnected: true,
      lastCheckId: 'check-1',
    });

    monitor.setStudioConnected(false);
    expect((await monitor.getHealth()).isStudioConnected).toBe(false);
  });

  it('tells the application server from browsers', async () => {
    const monitor = createLiveHealthMonitor();
    monitor.recordRequest({ headers: { 'sec-fetch-site': 'same-origin' } });
    monitor.recordRequest({ headers: { origin: 'https://example.com' } });
    expect((await monitor.getHealth()).isReadByServer).toBe(false);

    monitor.recordRequest({ headers: {} });
    expect((await monitor.getHealth()).isReadByServer).toBe(true);
  });

  it('reports a proxied application that does not listen', async () => {
    // Port 1 is reserved and closed
    expect(await createLiveHealthMonitor(1).getHealth()).toMatchObject({
      mode: 'proxy',
      isApplicationReachable: false,
    });
  });
});
