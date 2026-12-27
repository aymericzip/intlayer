/** Pitches played since the fake audio was installed. */
export const playedFrequencies: number[] = [];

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

export const setUserActivation = (hasBeenActive: boolean) =>
  Object.defineProperty(navigator, 'userActivation', {
    configurable: true,
    value: { hasBeenActive },
  });

/** Records the notes on a page the user interacted with. Returns the cleanup. */
export const installFakeAudio = (): (() => void) => {
  const originalAudioContext = window.AudioContext;

  playedFrequencies.length = 0;
  window.AudioContext = FakeAudioContext as unknown as typeof AudioContext;
  setUserActivation(true);

  return () => {
    window.AudioContext = originalAudioContext;
    Reflect.deleteProperty(navigator, 'userActivation');
  };
};
