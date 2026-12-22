import { Label } from '@intlayer/design-system/label';
import { type FC, type ReactNode, useId } from 'react';

type WizardFieldProps = {
  label: ReactNode;
  hint?: ReactNode;
  /** Receives the id to bind to the control. */
  children: (controlId: string) => ReactNode;
};

/** Label, control and hint of one field, styled like the design system form. */
export const WizardField: FC<WizardFieldProps> = ({
  label,
  hint,
  children,
}) => {
  const controlId = useId();

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={controlId}>{label}</Label>
      {children(controlId)}
      {hint && <p className="text-sm text-neutral">{hint}</p>}
    </div>
  );
};

/** Splits a comma separated field into trimmed, non-empty values. */
export const parseListField = (value: string): string[] =>
  value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
