import { afterEach, beforeEach, describe, expect, test, vi } from 'bun:test';
import { playToastSound } from './toastSound';
import { toast } from './useToast';

const playedFrequencies: number[] = [];

class FakeAudioContext {
  state = 'running';
  currentTime = 0;
  destination = {};

  createOscillator = () => {
    const oscillator = {
      type: 'sine',
      frequency: { value: 0 },
      connect: <Node>(node: Node) => node,
      start: () => playedFrequencies.push(oscillator.frequency.value),
      stop: () => {},
    };
    return oscillator;
  };

  createGain = () => ({
    gain: {
      setValueAtTime: () => {},
      linearRampToValueAtTime: () => {},
      exponentialRampToValueAtTime: () => {},
    },
    connect: <Node>(node: Node) => node,
  });
}

const originalAudioContext = window.AudioContext;
let currentTime = 0;

const setUserActivation = (hasBeenActive: boolean) =>
  Object.defineProperty(navigator, 'userActivation', {
    configurable: true,
    value: { hasBeenActive },
  });

describe('playToastSound', () => {
  beforeEach(() => {
    playedFrequencies.length = 0;
    // Each test starts past the interval of the previous one.
    currentTime += 10_000;
    vi.spyOn(performance, 'now').mockImplementation(() => currentTime);
    window.AudioContext = FakeAudioContext as unknown as typeof AudioContext;
    setUserActivation(true);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    window.AudioContext = originalAudioContext;
    Reflect.deleteProperty(navigator, 'userActivation');
  });

  test('rises for a success', async () => {
    await playToastSound('success');

    const [first = 0, second = 0] = playedFrequencies;
    expect(playedFrequencies).toHaveLength(2);
    expect(second).toBeGreaterThan(first);
  });

  test('falls for an error', async () => {
    await playToastSound('error');

    const [first = 0, second = 0] = playedFrequencies;
    expect(playedFrequencies).toHaveLength(2);
    expect(second).toBeLessThan(first);
  });

  test('stays silent for the default variant', async () => {
    await playToastSound('default');
    await playToastSound(undefined);

    expect(playedFrequencies).toHaveLength(0);
  });

  test('stays silent before the first user interaction', async () => {
    setUserActivation(false);
    await playToastSound('success');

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
