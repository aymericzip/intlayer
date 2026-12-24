import { usePresence } from '@intlayer/design-system/hooks';
import type { FC, PropsWithChildren } from 'react';

type StudioDialogProps = PropsWithChildren<{ isOpen: boolean }>;

/** Dialog over the whole Studio window. */
export const StudioDialog: FC<StudioDialogProps> = ({ isOpen, children }) => {
  const { isMounted, ref } = usePresence<HTMLDivElement>(isOpen);

  if (!isMounted) return null;

  return (
    <div
      ref={ref}
      data-state={isOpen ? 'open' : 'closed'}
      className="group/dialog absolute inset-0 z-10 flex items-center justify-center bg-background/80 p-4 transition-opacity duration-300 data-[state=closed]:opacity-0 starting:opacity-0"
    >
      <div className="flex w-full max-w-xl flex-col gap-4 rounded-2xl border border-neutral/20 bg-card p-5 shadow-lg transition-[translate,scale] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] group-data-[state=closed]/dialog:translate-y-3 group-data-[state=closed]/dialog:scale-98 motion-reduce:transition-none md:p-6 starting:translate-y-6 starting:scale-96">
        {children}
      </div>
    </div>
  );
};
