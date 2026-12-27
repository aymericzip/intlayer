'use client';

import { playSound } from '@utils/playSound';
import { useEffect } from 'react';

/**
 * Plays a tick when a modal or a panel appears, and another when it disappears,
 * including when it is unmounted while open.
 */
export const useOpenCloseSound = (isOpen: boolean): void => {
  useEffect(() => {
    if (!isOpen) return;

    playSound('open');

    return () => playSound('close');
  }, [isOpen]);
};
