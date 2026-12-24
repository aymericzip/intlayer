import { cva, type VariantProps } from '@utils/cn';
import type { DetailedHTMLProps, FC, InputHTMLAttributes } from 'react';

// Optional: your own cn helper to merge class names
const cn = (...classes: (string | undefined | false | null)[]) =>
  classes.filter(Boolean).join(' ');

export const inputVariants = cva(
  [
    // base styles
    'w-full select-text resize-none text-base shadow-none outline-none',
    'transition-all duration-300 md:text-sm',
    'ring-0',
    'disabled:opacity-50',

    // Corner shape
    'rounded-xl [corner-shape:squircle] supports-[corner-shape:squircle]:rounded-2xl',
  ].join(' '),
  {
    variants: {
      variant: {
        default: [
          'text-foreground',
          'bg-transparent',
          'border border-text/15',
          'ring-text/20',

          // Focus ring
          'disabled:ring-0',
          'hover:border-text/30 hover:ring-3',
          'focus-within:border-text/40 focus-within:ring-4',
          'focus-visible:border-text/40 focus-visible:outline-none focus-visible:ring-4',

          // Remove any weird box-shadow
          '[box-shadow:none] focus:[box-shadow:none]',

          // aria-invalid border color
          'aria-invalid:border-error',
        ].join(' '),
        invisible: 'border-none text-inherit ring-0 outline-none',
      },
      size: {
        sm: 'px-2 py-2 text-sm md:py-1.5 md:text-xs',
        md: 'px-2 py-3 md:py-2',
        lg: 'p-4',
      },
      validationStyleEnabled: {
        disabled: '',
        enabled: 'valid:border-success invalid:border-error',
      },
    },
    order: ['variant', 'size', 'validationStyleEnabled'],
    defaultVariants: {
      variant: 'default',
      size: 'md',
      validationStyleEnabled: 'disabled',
    },
  }
);

export type InputVariant = 'default' | 'invisible';

export type InputSize = 'md' | 'lg';

export type InputProps = Omit<
  DetailedHTMLProps<InputHTMLAttributes<HTMLInputElement>, HTMLInputElement>,
  'size'
> & {
  validationStyleEnabled?: boolean;
} & Omit<VariantProps<typeof inputVariants>, 'validationStyleEnabled'>;

export const Input: FC<InputProps> = ({
  validationStyleEnabled = false,
  variant,
  size,
  className,
  ...props
}) => (
  <input
    className={cn(
      inputVariants({
        variant,
        size,
        validationStyleEnabled: validationStyleEnabled ? 'enabled' : 'disabled',
      }),
      className
    )}
    suppressHydrationWarning
    {...props}
  />
);
