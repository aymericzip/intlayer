type SoundNote = {
  /** Pitch, in hertz. */
  frequency: number;
  /** Delay from the start of the sound, in seconds. */
  offset: number;
};

type Sound = {
  notes: SoundNote[];
  /** Length of each note, in seconds. */
  duration: number;
  /** Loudest gain of a note. */
  peakGain: number;
};

/** Outcomes the user waits for: slightly longer and louder than a tick. */
const NOTIFICATION = { duration: 0.18, peakGain: 0.04 };
/** Steps of a session or a conversation. */
const CHIME = { duration: 0.09, peakGain: 0.022 };
/** Feedback of a control: short enough to be heard as a tick. */
const TICK = { duration: 0.035, peakGain: 0.018 };

const SOUNDS = {
  success: {
    ...NOTIFICATION,
    notes: [
      { frequency: 659.25, offset: 0 },
      { frequency: 880, offset: 0.08 },
    ],
  },
  error: {
    ...NOTIFICATION,
    notes: [
      { frequency: 311.13, offset: 0 },
      { frequency: 233.08, offset: 0.1 },
    ],
  },
  signIn: {
    ...CHIME,
    notes: [
      { frequency: 523.25, offset: 0 },
      { frequency: 783.99, offset: 0.07 },
    ],
  },
  signOut: {
    ...CHIME,
    notes: [
      { frequency: 783.99, offset: 0 },
      { frequency: 523.25, offset: 0.07 },
    ],
  },
  send: {
    ...CHIME,
    duration: 0.06,
    notes: [
      { frequency: 587.33, offset: 0 },
      { frequency: 1174.66, offset: 0.04 },
    ],
  },
  /** A modal or a panel appears. */
  open: {
    ...TICK,
    notes: [
      { frequency: 740, offset: 0 },
      { frequency: 987.77, offset: 0.035 },
    ],
  },
  /** A modal or a panel disappears. */
  close: {
    ...TICK,
    notes: [
      { frequency: 987.77, offset: 0 },
      { frequency: 740, offset: 0.035 },
    ],
  },
  expand: { ...TICK, notes: [{ frequency: 1318.51, offset: 0 }] },
  collapse: { ...TICK, notes: [{ frequency: 1046.5, offset: 0 }] },
  select: { ...TICK, notes: [{ frequency: 1567.98, offset: 0 }] },
  navigate: {
    ...TICK,
    peakGain: 0.012,
    notes: [{ frequency: 1174.66, offset: 0 }],
  },
  locale: {
    ...TICK,
    notes: [
      { frequency: 1318.51, offset: 0 },
      { frequency: 1760, offset: 0.05 },
    ],
  },
  themeLight: {
    ...TICK,
    notes: [
      { frequency: 1046.5, offset: 0 },
      { frequency: 1567.98, offset: 0.04 },
    ],
  },
  themeDark: {
    ...TICK,
    notes: [
      { frequency: 1046.5, offset: 0 },
      { frequency: 698.46, offset: 0.04 },
    ],
  },
  copy: {
    ...TICK,
    notes: [
      { frequency: 1760, offset: 0 },
      { frequency: 1760, offset: 0.055 },
    ],
  },
} satisfies Record<string, Sound>;

export type SoundName = keyof typeof SOUNDS;

const ATTACK_DURATION = 0.004;

/** One action often triggers several sounds: only the first one plays, in ms. */
const SOUND_INTERVAL = 150;
/** A navigation mostly follows an action that already made a sound, in ms. */
const NAVIGATION_INTERVAL = 400;

let audioContext: AudioContext | undefined;
let lastPlayedAt = Number.NEGATIVE_INFINITY;
let lastNotifiedAt = Number.NEGATIVE_INFINITY;

/** Reserves the turn of a sound, or refuses it if it is too close to another. */
const takeTurn = (name: SoundName): boolean => {
  const now = performance.now();

  if (name === 'success' || name === 'error') {
    // An outcome is worth hearing even right after the tick of its button
    if (now - lastNotifiedAt < SOUND_INTERVAL) return false;
    lastNotifiedAt = now;
  } else {
    const interval = name === 'navigate' ? NAVIGATION_INTERVAL : SOUND_INTERVAL;
    if (now - lastPlayedAt < interval) return false;
  }

  lastPlayedAt = now;
  return true;
};

const playNote = (
  context: AudioContext,
  { frequency, offset }: SoundNote,
  { duration, peakGain }: Sound
): void => {
  const startTime = context.currentTime + offset;
  const endTime = startTime + duration;
  const oscillator = context.createOscillator();
  const gain = context.createGain();

  oscillator.type = 'sine';
  oscillator.frequency.value = frequency;

  // Ramps instead of steps: an abrupt gain change is heard as a crackle.
  gain.gain.setValueAtTime(0, startTime);
  gain.gain.linearRampToValueAtTime(peakGain, startTime + ATTACK_DURATION);
  gain.gain.exponentialRampToValueAtTime(0.0001, endTime);

  oscillator.connect(gain).connect(context.destination);
  oscillator.start(startTime);
  oscillator.stop(endTime);
};

const playNotes = async (sound: Sound): Promise<void> => {
  try {
    audioContext ??= new window.AudioContext();
    const context = audioContext;

    if (context.state !== 'running') await context.resume();

    for (const note of sound.notes) playNote(context, note, sound);
  } catch {
    // Sounds are decorative: without an audio device, the interface is enough.
  }
};

/**
 * Plays a short, quiet interface sound. Silent on the server, and on a page the
 * user has not interacted with yet: browsers block its audio, and would release
 * it late, on the first click.
 *
 * @example
 * ```ts
 * await navigator.clipboard.writeText(text);
 * playSound('copy');
 * ```
 */
export const playSound = (name: SoundName): void => {
  if (typeof window === 'undefined' || !window.AudioContext) return;
  if (navigator.userActivation?.hasBeenActive === false) return;
  if (!takeTurn(name)) return;

  void playNotes(SOUNDS[name]);
};
