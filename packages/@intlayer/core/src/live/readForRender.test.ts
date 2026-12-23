import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { getLiveReadMode } from './liveStore';
import { readForRender } from './readForRender';

describe('readForRender', () => {
  const { INTLAYER_LIVE_SYNC } = process.env;

  beforeEach(() => {
    delete process.env.INTLAYER_LIVE_SYNC;
  });

  afterEach(() => {
    if (INTLAYER_LIVE_SYNC === undefined) delete process.env.INTLAYER_LIVE_SYNC;
    else process.env.INTLAYER_LIVE_SYNC = INTLAYER_LIVE_SYNC;
  });

  it('reads the content of the build on a server', () => {
    expect(readForRender(getLiveReadMode, 0)).toBe('bundle');
  });

  it('reads directly when live sync is off', () => {
    process.env.INTLAYER_LIVE_SYNC = 'false';

    expect(readForRender(getLiveReadMode, 0)).toBe('live');
  });
});
