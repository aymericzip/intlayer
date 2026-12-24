'use client';

import { cn } from '@utils/cn';
import type { ComponentProps, FC } from 'react';
import { FormCreateButton } from '../FormCreateButton';
import { InputElement } from './InputElement';

type InputSubmitElementProps = ComponentProps<typeof InputElement> & {
  /** Accessible label of the submit button. */
  submitLabel: string;
  isLoading?: boolean;
};

/**
 * Only field of a short creation form, with its "+ Create" button at its end
 * (below it on a phone). The placeholder names the field: its label and its
 * description are left to screen readers.
 */
export const InputSubmitElement: FC<InputSubmitElementProps> = ({
  submitLabel,
  isLoading,
  className,
  layoutClassName,
  ...props
}) => (
  <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-start">
    <InputElement
      {...props}
      className={cn('h-10 py-0 text-sm md:py-0', className)}
      layoutClassName={cn(
        'w-auto min-w-0 flex-1 gap-1 px-0 py-0 [&>div:first-child]:sr-only',
        layoutClassName
      )}
    />
    <FormCreateButton
      size="custom"
      className="h-10 w-full shrink-0 px-5 text-sm sm:w-auto"
      isLoading={isLoading}
      label={submitLabel}
    />
  </div>
);
