import type { ToastProps } from './Toast';

type ToastVariant = ToastProps['variant'];

type ToastNote = {
  /** Pitch, in hertz. */
  frequency: number;
  /** Delay from the start of the sound, in seconds. */
  offset: number;
};

/** Peak gain of a note: quiet enough to stay in the background. */
const PEAK_GAIN = 0.04;
const ATTACK_DURATION = 0.01;
const NOTE_DURATION = 0.18;

/** Toasts created within this window, in milliseconds, share one sound. */
const SOUND_INTERVAL = 150;

/** Rising notes for a success, falling and lower ones for an error. */
const TOAST_NOTES = {
  success: [
    { frequency: 659.25, offset: 0 },
    { frequency: 880, offset: 0.08 },
  ],
  error: [
    { frequency: 311.13, offset: 0 },
    { frequency: 233.08, offset: 0.1 },
  ],
} satisfies Partial<Record<NonNullable<ToastVariant>, ToastNote[]>>;

let audioContext: AudioContext | undefined;
let lastPlayedAt = Number.NEGATIVE_INFINITY;

const playNote = (
  context: AudioContext,
  { frequency, offset }: ToastNote
): void => {
  const startTime = context.currentTime + offset;
  const endTime = startTime + NOTE_DURATION;
  const oscillator = context.createOscillator();
  const gain = context.createGain();

  oscillator.type = 'sine';
  oscillator.frequency.value = frequency;

  // Ramps instead of steps: an abrupt gain change is heard as a click.
  gain.gain.setValueAtTime(0, startTime);
  gain.gain.linearRampToValueAtTime(PEAK_GAIN, startTime + ATTACK_DURATION);
  gain.gain.exponentialRampToValueAtTime(0.0001, endTime);

  oscillator.connect(gain).connect(context.destination);
  oscillator.start(startTime);
  oscillator.stop(endTime);
};

/**
 * Plays a short, quiet sound for success and error toasts. Other variants are
 * silent, and so is a page the user has not interacted with yet: browsers block
 * its audio, and would release it late, on the first click.
 */
export const playToastSound = async (variant: ToastVariant): Promise<void> => {
  if (variant !== 'success' && variant !== 'error') return;
  if (typeof window === 'undefined' || !window.AudioContext) return;
  if (navigator.userActivation?.hasBeenActive === false) return;

  const now = performance.now();
  if (now - lastPlayedAt < SOUND_INTERVAL) return;
  lastPlayedAt = now;

  try {
    audioContext ??= new window.AudioContext();
    const context = audioContext;

    if (context.state !== 'running') await context.resume();

    for (const note of TOAST_NOTES[variant]) playNote(context, note);
  } catch {
    // The sound is decorative: without an audio device, the toast is enough.
  }
};
