import { afterEach, beforeEach, describe, expect, test, vi } from 'bun:test';
import {
  installFakeAudio,
  playedFrequencies,
  setUserActivation,
} from '../../../test/fakeAudio';
import { playToastSound } from './toastSound';
import { toast } from './useToast';

let currentTime = 0;
let restoreAudio: () => void;

describe('playToastSound', () => {
  beforeEach(() => {
    restoreAudio = installFakeAudio();
    // Each test starts past the interval of the previous one.
    currentTime += 10_000;
    vi.spyOn(performance, 'now').mockImplementation(() => currentTime);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    restoreAudio();
  });

  test('rises for a success', () => {
    playToastSound('success');

    const [first = 0, second = 0] = playedFrequencies;
    expect(playedFrequencies).toHaveLength(2);
    expect(second).toBeGreaterThan(first);
  });

  test('falls for an error', () => {
    playToastSound('error');

    const [first = 0, second = 0] = playedFrequencies;
    expect(playedFrequencies).toHaveLength(2);
    expect(second).toBeLessThan(first);
  });

  test('stays silent for the default variant', () => {
    playToastSound('default');
    playToastSound(undefined);

    expect(playedFrequencies).toHaveLength(0);
  });

  test('stays silent before the first user interaction', () => {
    setUserActivation(false);
    playToastSound('success');

    expect(playedFrequencies).toHaveLength(0);
  });

  test('plays once for toasts created together', () => {
    toast({ title: 'First error', variant: 'error' });
    toast({ title: 'Second error', variant: 'error' });
    expect(playedFrequencies).toHaveLength(2);

    currentTime += 1000;
    toast({ title: 'Later error', variant: 'error' });
    expect(playedFrequencies).toHaveLength(4);
  });

  test('plays when an update settles the toast', () => {
    const { id, update } = toast({ title: 'Saving' });
    expect(playedFrequencies).toHaveLength(0);

    update({ id, title: 'Saved', variant: 'success' });
    expect(playedFrequencies).toHaveLength(2);
  });
});
