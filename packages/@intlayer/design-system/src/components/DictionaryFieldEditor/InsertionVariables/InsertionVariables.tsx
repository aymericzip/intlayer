'use client';

import { Button } from '@components/Button';
import { TriangleAlert } from '@components/Icons';
import { cn } from '@utils/cn';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { getMissingVariables } from './insertionScope';
import { useInsertionScope } from './InsertionScopeProvider';

const CHIP_CLASS_NAME =
  'inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-mono text-xs';

export type InsertionVariablesProps = {
  /** Text the variables are checked against. */
  text: string;
  /** Inserts a placeholder in the text. Omitted, the chips are read-only. */
  onInsert?: (placeholder: string) => void;
};

/**
 * Variables of the field, under one of its texts: a click inserts one at the
 * caret, and those the text lost are flagged.
 */
export const InsertionVariables: FC<InsertionVariablesProps> = ({
  text,
  onInsert,
}) => {
  const scope = useInsertionScope();
  const { variables, insertVariable, missingVariable } = useIntlayer(
    'insertion-variables'
  );

  if (!scope || scope.variables.length === 0) return null;

  const missingVariables = scope.isEveryVariableRequired
    ? getMissingVariables(text, scope.variables)
    : [];

  return (
    <ul
      aria-label={variables.value}
      className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5"
    >
      {scope.variables.map((variable) => {
        const isMissing = missingVariables.includes(variable);
        const placeholder = `{{${variable}}}`;
        const chipClassName = cn(
          CHIP_CLASS_NAME,
          isMissing ? 'bg-warning/15 text-warning' : 'bg-text/5 text-neutral'
        );
        const chipContent = (
          <>
            {isMissing && (
              <TriangleAlert className="size-3 shrink-0" aria-hidden />
            )}
            <bdi dir="ltr">{placeholder}</bdi>
            {isMissing && (
              <span className="sr-only">{missingVariable.value}</span>
            )}
          </>
        );

        return (
          <li key={variable}>
            {onInsert ? (
              <Button
                label={`${insertVariable.value} ${placeholder}${isMissing ? ` (${missingVariable.value})` : ''}`}
                title={isMissing ? missingVariable.value : insertVariable.value}
                variant="none"
                color="custom"
                size="custom"
                roundedSize="none"
                className={cn(chipClassName, 'hover:bg-text/10')}
                // Keeps the focus, hence the caret, in the text
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => onInsert(placeholder)}
              >
                <span className="inline-flex items-center gap-1">
                  {chipContent}
                </span>
              </Button>
            ) : (
              <span
                className={chipClassName}
                title={isMissing ? missingVariable.value : undefined}
              >
                {chipContent}
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
};
