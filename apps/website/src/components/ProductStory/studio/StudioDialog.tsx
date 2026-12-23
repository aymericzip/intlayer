import { AnimatePresence, m } from 'framer-motion';
import type { FC, PropsWithChildren } from 'react';

type StudioDialogProps = PropsWithChildren<{ isOpen: boolean }>;

/** Dialog over the whole Studio window. */
export const StudioDialog: FC<StudioDialogProps> = ({ isOpen, children }) => (
  <AnimatePresence>
    {isOpen && (
      <m.div
        className="absolute inset-0 z-10 flex items-center justify-center bg-background/80 p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <m.div
          className="flex w-full max-w-xl flex-col gap-4 rounded-2xl border border-neutral/20 bg-card p-5 shadow-lg md:p-6"
          initial={{ y: 24, scale: 0.96 }}
          animate={{ y: 0, scale: 1 }}
          exit={{ y: 12, scale: 0.98 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        >
          {children}
        </m.div>
      </m.div>
    )}
  </AnimatePresence>
);
