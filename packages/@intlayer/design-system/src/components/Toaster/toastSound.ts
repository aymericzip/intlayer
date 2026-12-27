import { playSound } from '@utils/playSound';
import type { ToastProps } from './Toast';

/** Plays the sound of success and error toasts. Other variants are silent. */
export const playToastSound = (variant: ToastProps['variant']): void => {
  if (variant === 'success' || variant === 'error') playSound(variant);
};
