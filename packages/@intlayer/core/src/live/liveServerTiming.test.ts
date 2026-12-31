import { describe, expect, it } from 'bun:test';
import {
  getLiveServerTiming,
  LIVE_SERVER_TIMING_MAX_LENGTH,
} from './liveServerTiming';

describe('getLiveServerTiming', () => {
  it('lists the changed dictionaries, safe inside a header', () => {
    expect(getLiveServerTiming({ home: 'a', 'my "key"é': 'b' }, 12)).toBe(
      'intlayer-live;dur=12;desc="home=a&my%20%22key%22%C3%A9=b"'
    );
    expect(getLiveServerTiming({}, 12)).toBe('intlayer-live;dur=12;desc=""');
  });

  it('is left out when too long for a header', () => {
    expect(
      getLiveServerTiming(
        { home: 'a'.repeat(LIVE_SERVER_TIMING_MAX_LENGTH) },
        1
      )
    ).toBeUndefined();
  });
});
