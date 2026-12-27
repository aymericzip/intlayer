import { WandSparkles } from '@intlayer/design-system/icons';
import type { FC } from 'react';
import { PermissionButton } from './PermissionButton';

type AIFillButtonProps = {
  /** Accessible name, may carry the target (locale, record). */
  label: string;
  /** Hover hint. */
  hint: string;
  disabled?: boolean;
  isLoading?: boolean;
  onClick: () => void;
};

/**
 * AI button filling missing values with AI, as in the dictionary
 * grid: per locale column, per record and per field.
 */
export const AIFillButton: FC<AIFillButtonProps> = ({
  label,
  hint,
  disabled = false,
  isLoading = false,
  onClick,
}) => (
  <PermissionButton
    permission="databaseRecord:write"
    isTranslationAction
    label={label}
    hint={hint}
    Icon={WandSparkles}
    iconClassName="size-4"
    variant="none"
    color="custom"
    size="custom"
    roundedSize="sm"
    className="p-1 text-text hover:bg-text/10"
    disabled={disabled}
    isLoading={isLoading}
    onClick={onClick}
  />
);
