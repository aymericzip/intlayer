import { afterEach, beforeEach, describe, expect, test, vi } from 'bun:test';
import {
  installFakeAudio,
  playedFrequencies,
  setUserActivation,
} from '../../test/fakeAudio';
import { playSound } from './playSound';

let currentTime = 0;
let restoreAudio: () => void;

describe('playSound', () => {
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

  test('plays only the first sound of an action', () => {
    playSound('locale');
    playSound('select');

    expect(playedFrequencies).toHaveLength(2);
  });

  test('plays a tick for each separate action', () => {
    playSound('select');
    currentTime += 200;
    playSound('select');

    expect(playedFrequencies).toHaveLength(2);
  });

  test('keeps a navigation silent after the action that caused it', () => {
    playSound('select');
    currentTime += 200;
    playSound('navigate');
    expect(playedFrequencies).toHaveLength(1);

    currentTime += 1000;
    playSound('navigate');
    expect(playedFrequencies).toHaveLength(2);
  });

  test('plays an outcome right after the tick of its button', () => {
    playSound('select');
    playSound('error');

    expect(playedFrequencies).toHaveLength(3);
  });

  test('stays silent before the first user interaction', () => {
    setUserActivation(false);
    playSound('select');

    expect(playedFrequencies).toHaveLength(0);
  });
});
