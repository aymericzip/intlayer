import { afterEach, beforeEach, describe, expect, test, vi } from 'bun:test';
import { cleanup, renderHook } from '@testing-library/react';
import { installFakeAudio, playedFrequencies } from '../../test/fakeAudio';
import { useOpenCloseSound } from './useOpenCloseSound';

let currentTime = 0;
let restoreAudio: () => void;

describe('useOpenCloseSound', () => {
  beforeEach(() => {
    restoreAudio = installFakeAudio();
    currentTime += 10_000;
    vi.spyOn(performance, 'now').mockImplementation(() => currentTime);
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    restoreAudio();
  });

  test('is silent while closed, then ticks on open and on close', () => {
    const { rerender } = renderHook(({ isOpen }) => useOpenCloseSound(isOpen), {
      initialProps: { isOpen: false },
    });
    expect(playedFrequencies).toHaveLength(0);

    rerender({ isOpen: true });
    expect(playedFrequencies).toHaveLength(2);

    currentTime += 1000;
    rerender({ isOpen: false });
    expect(playedFrequencies).toHaveLength(4);
  });

  test('ticks when it is unmounted while open', () => {
    const { unmount } = renderHook(() => useOpenCloseSound(true));
    currentTime += 1000;
    unmount();

    expect(playedFrequencies).toHaveLength(4);
  });
});
