import { describe, expect, it } from 'bun:test';
import { getLivePathSteps, type LivePathObservation } from './getLivePathSteps';

const proxyHealth = {
  status: 'ok',
  mode: 'proxy',
  isStudioConnected: true,
  lastCheckId: 'check',
  isApplicationReachable: true,
  isReadByServer: false,
} as const;

const getResults = (
  health: LivePathObservation['answer']['health'],
  {
    serverCount = 1,
    liveUrl = 'https://example.com/_intlayer',
  }: { serverCount?: number; liveUrl?: string } = {}
): string[] =>
  getLivePathSteps({
    pageUrl: 'https://example.com/',
    checkId: 'check',
    serverCount,
    answer: { liveUrl, health },
  }).map(({ result }) => result);

describe('getLivePathSteps', () => {
  it('follows a change through the proxy', () => {
    expect(getResults(proxyHealth)).toEqual([
      'checkReceived',
      'applicationReachable',
      'pageConnected',
    ]);
    expect(
      getResults({ ...proxyHealth, isApplicationReachable: false })[1]
    ).toBe('applicationUnreachable');
  });

  it('follows a change through a server on its own port', () => {
    const health = {
      ...proxyHealth,
      mode: 'standalone',
      isApplicationReachable: null,
    } as const;

    expect(getResults(health)[1]).toBe('notReadByServer');
    expect(getResults({ ...health, isReadByServer: true })[1]).toBe(
      'readByServer'
    );
  });

  it('tells why Studio does not reach the server of the site', () => {
    expect(
      getResults({
        ...proxyHealth,
        lastCheckId: null,
        isStudioConnected: false,
      })
    ).toContain('studioDisconnected');
    // Connected with the access key of another project or environment
    expect(getResults({ ...proxyHealth, lastCheckId: 'other' })).toContain(
      'otherServer'
    );
    expect(getResults({ status: 'ok' })).toEqual([
      'outdatedServer',
      'pageConnected',
    ]);
  });

  it('tells a missing server from one the page cannot reach', () => {
    expect(getResults(null, { serverCount: 0 })).toEqual([
      'noServer',
      'pageBlocked',
    ]);
    expect(getResults(null)).toEqual(['serverConnected', 'pageBlocked']);
    expect(
      getResults(null, { liveUrl: 'http://localhost:4000/_intlayer' })
    ).toEqual(['serverConnected', 'localUrl']);
  });
});
