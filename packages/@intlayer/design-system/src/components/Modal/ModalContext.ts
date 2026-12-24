'use client';

import { createContext, useContext } from 'react';

type ModalContextValue = {
  /** Whether Enter triggers the submit button of the modal. */
  isSubmittedOnEnter: boolean;
  /** Whether the content scrolls, `ModalActions` then stays in view. */
  isScrollable: boolean;
  /** Closes the modal, when it can be closed. */
  onClose?: () => void;
};

export const ModalContext = createContext<ModalContextValue | null>(null);

/** Behavior of the closest `<Modal>`, `null` outside of one. */
export const useModalContext = (): ModalContextValue | null =>
  useContext(ModalContext);
