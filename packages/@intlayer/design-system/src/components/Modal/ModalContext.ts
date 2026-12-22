'use client';

import { createContext, useContext } from 'react';

type ModalContextValue = {
  /** Whether Enter triggers the submit button of the modal. */
  isSubmittedOnEnter: boolean;
};

export const ModalContext = createContext<ModalContextValue | null>(null);

/** Behavior of the closest `<Modal>`, `null` outside of one. */
export const useModalContext = (): ModalContextValue | null =>
  useContext(ModalContext);
