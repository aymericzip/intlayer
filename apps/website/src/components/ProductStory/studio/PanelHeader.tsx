import { X } from '@intlayer/design-system/icons';
import { cn } from '@intlayer/design-system/utils';
import type { FC, PropsWithChildren } from 'react';
import { useIntlayer } from 'react-intlayer';

type PanelHeaderProps = PropsWithChildren<{
  onClose: () => void;
  className?: string;
}>;

/** Title of a side panel of Studio, with its close button. */
export const PanelHeader: FC<PanelHeaderProps> = ({
  onClose,
  className,
  children,
}) => {
  const { closeLabel } = useIntlayer('studio-story-ui');

  return (
    <div
      className={cn(
        'flex h-11 shrink-0 items-center justify-between gap-2 border-b border-neutral/20 ps-4 pe-2 text-xs font-medium',
        className
      )}
    >
      <span className="truncate">{children}</span>
      <button
        type="button"
        aria-label={closeLabel.value}
        onClick={onClose}
        className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-text/10 hover:text-foreground"
      >
        <X className="size-3.5" />
      </button>
    </div>
  );
};
