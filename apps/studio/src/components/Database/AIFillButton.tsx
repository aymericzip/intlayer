import { Sparkles } from 'lucide-react';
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
 * Sparkles button filling missing values with AI, as in the dictionary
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
    Icon={Sparkles}
    iconClassName="size-3.5"
    variant="none"
    color="custom"
    size="custom"
    roundedSize="sm"
    className="p-0.5 text-text hover:bg-text/10"
    disabled={disabled}
    isLoading={isLoading}
    onClick={onClick}
  />
);
