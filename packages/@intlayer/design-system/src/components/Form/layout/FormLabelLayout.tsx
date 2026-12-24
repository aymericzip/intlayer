import { InformationTag } from '@components/InformationTag';
import { cn } from '@utils/cn';
import type { FC, ReactNode } from 'react';
import { FormLabel } from '../FormLabel';
import { RequiredStar } from './RequiredStar';

export type FormLabelLayoutProps = {
  children?: ReactNode;
  isRequired?: boolean;
  info?: string;
  htmlFor?: string;
  className?: string;
};

export const FormLabelLayout: FC<FormLabelLayoutProps> = ({
  children,
  isRequired,
  info,
  htmlFor,
  className,
}) => (
  <div className="flex items-center gap-1 text-sm leading-tight">
    {children && (
      <FormLabel
        htmlFor={htmlFor}
        id={`${htmlFor}-label`}
        suppressHydrationWarning
        className={cn('mb-0 font-medium', className)}
      >
        {children}
        <RequiredStar isRequired={isRequired} />
      </FormLabel>
    )}
    {info && <InformationTag content={info} />}
  </div>
);
