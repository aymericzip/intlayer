import { Button, type ButtonProps } from '@intlayer/design-system/button';
import { PopoverHint } from '@intlayer/design-system/popover';
import { type FC, type ReactNode, useId } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useDatabaseSession } from './useDatabaseSession';
import type { DatabasePermission } from './utils/databaseAccess';

export type PermissionButtonProps = Omit<ButtonProps, 'title'> & {
  /** Permission the action needs. */
  permission: DatabasePermission;
  /** Hover hint, in place of a native `title`. */
  hint?: ReactNode;
  /**
   * The action only writes translations, so a translation reviewer may run
   * it (save of an existing record, Auto-fill).
   */
  isTranslationAction?: boolean;
};

/**
 * Button of an action that needs a permission. Without it, the button stays
 * visible but disabled, with a hint naming the missing permission (UI-81).
 * A translation reviewer only runs translation actions (UI-82). The backend
 * remains the only real barrier.
 */
export const PermissionButton: FC<PermissionButtonProps> = ({
  permission,
  disabled,
  hint,
  isTranslationAction = false,
  ...buttonProps
}) => {
  const { getActionLock } = useDatabaseSession();
  const { missingPermission, lockReasons } = useIntlayer('database-common');
  const lockReason = getActionLock(permission, isTranslationAction);
  const isAllowed = lockReason === null;
  const descriptionId = useId();

  const shownHint =
    lockReason === null
      ? hint
      : lockReason === 'reviewer'
        ? lockReasons.reviewer.value
        : `${missingPermission.value} ${permission}`;
  const button = (
    <Button
      {...buttonProps}
      disabled={!isAllowed || disabled}
      aria-describedby={isAllowed ? undefined : descriptionId}
    />
  );

  if (!shownHint) return button;

  return (
    <PopoverHint hint={shownHint}>
      {button}
      {/* Announced without hovering, the hint mounting on first hover only */}
      {!isAllowed && (
        <span id={descriptionId} className="sr-only">
          {shownHint}
        </span>
      )}
    </PopoverHint>
  );
};
