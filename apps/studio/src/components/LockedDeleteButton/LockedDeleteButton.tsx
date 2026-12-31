import { Button } from '@intlayer/design-system/button';
import { CircleHelp, Trash2 } from '@intlayer/design-system/icons';
import { PopoverHint } from '@intlayer/design-system/popover';
import type { FC, ReactNode } from 'react';

type LockedDeleteButtonProps = {
  /** Label of the disabled button. */
  label: string;
  /** Why the entry cannot be deleted here, and what to do instead. */
  hint: ReactNode;
  /** Source of the hint, read by screen readers. May hold Markdown code marks. */
  hintText: string;
};

/** Disabled delete button, next to a help button that explains the lock. */
export const LockedDeleteButton: FC<LockedDeleteButtonProps> = ({
  label,
  hint,
  hintText,
}) => (
  <PopoverHint
    hint={hint}
    xAlign="end"
    className="items-center"
    panelClassName="max-w-xs whitespace-normal"
  >
    <Button
      variant="hoverable"
      color="text"
      className="hover:text-error"
      size="icon-sm"
      Icon={Trash2}
      label={label}
      disabled
    />
    {/* A disabled button gets no focus: this one opens the hint */}
    <Button
      variant="hoverable"
      color="text"
      size="icon-sm"
      Icon={CircleHelp}
      label={hintText.replaceAll('`', '')}
    />
  </PopoverHint>
);
