import { cn, cva, type VariantProps } from '@utils/cn';
import type {
  DetailedHTMLProps,
  FC,
  InputHTMLAttributes,
  ReactNode,
} from 'react';

export const radioVariants = cva(
  [
    'appearance-none',
    'relative cursor-pointer rounded-full border-2',
    'focus:outline-0',
    'checked:hover:opacity-90',
    'ring-offset-background',
    'not-checked:hover:bg-neutral-500/10',
    'disabled:opacity-50',

    // Subtle ring, only for keyboard focus and hover
    'ring-0 transition-[background-color,border-color,box-shadow,opacity] duration-150 ease-out hover:ring-2 focus-visible:ring-2',

    // Crisp SVG checkmark (mask), centered, in the opposite text color
    "checked:before:absolute checked:before:inset-0 checked:before:content-['']",
    'checked:before:bg-text-opposite',
    'checked:before:mask-[url(data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20viewBox=%270%200%2016%2016%27%20fill=%27none%27%20stroke=%27black%27%20stroke-width=%272.5%27%20stroke-linecap=%27round%27%20stroke-linejoin=%27round%27%3E%3Cpath%20d=%27M3.5%208.5l3%203%206-7%27/%3E%3C/svg%3E)]',
    'checked:before:mask-size-[75%] checked:before:mask-center checked:before:mask-no-repeat',

    "after:absolute after:-inset-2 after:content-['']",
  ].join(' '),
  {
    variants: {
      variant: {
        default: '',
      },
      size: {
        xs: 'size-4',
        sm: 'size-6',
        md: 'size-7',
        lg: 'size-9',
      },
      color: {
        neutral:
          'border-neutral/30 ring-neutral/15 checked:border-neutral checked:bg-neutral',
        light:
          'border-white/30 ring-white/15 checked:border-white checked:bg-white',
        text: 'border-text/30 ring-text/15 checked:border-text checked:bg-text',
        'text-inverse':
          'border-text-inverse/30 ring-text-inverse/15 checked:border-text-inverse checked:bg-text-inverse',
        dark: 'border-neutral-800/30 ring-neutral-800/15 checked:border-neutral-800 checked:bg-neutral-800',
        error:
          'border-error/30 ring-error/15 checked:border-error checked:bg-error',
        success:
          'border-success/30 ring-success/15 checked:border-success checked:bg-success',
        custom:
          'border-custom/30 ring-custom/15 checked:border-custom checked:bg-custom',
      },
      validationStyleEnabled: {
        disabled: '',
        enabled: 'valid:border-success invalid:border-error',
      },
    },
    order: ['variant', 'size', 'color', 'validationStyleEnabled'],
    defaultVariants: {
      variant: 'default',
      color: 'text',
      validationStyleEnabled: 'disabled',
      size: 'md',
    },
  }
);

export type RadioSize = 'xs' | 'sm' | 'md' | 'lg';

export type RadioColor =
  | 'neutral'
  | 'light'
  | 'text'
  | 'text-inverse'
  | 'dark'
  | 'error'
  | 'success'
  | 'custom';

export type RadioProps = Omit<
  DetailedHTMLProps<InputHTMLAttributes<HTMLInputElement>, HTMLInputElement>,
  'size' | 'type'
> & {
  name: string;
  validationStyleEnabled?: boolean;
  label?: ReactNode;
} & Omit<
    VariantProps<typeof radioVariants>,
    'validationStyleEnabled' | 'size' | 'color'
  > & {
    size?: RadioSize | `${RadioSize}`;
    color?: RadioColor | `${RadioColor}`;
    labelClassName?: string;
  };

const RadioInput: FC<RadioProps> = ({
  validationStyleEnabled = false,
  label,
  size,
  color,
  name,
  variant,
  className,
  labelClassName,
  ...props
}) => (
  <input
    type="radio"
    name={name}
    className={cn(
      radioVariants({
        variant,
        size,
        color,
        validationStyleEnabled: validationStyleEnabled ? 'enabled' : 'disabled',
      }),
      className
    )}
    {...props}
  />
);

export const Radio: FC<RadioProps> = (props) => {
  const { label, name, id } = props;

  return label ? (
    <label
      htmlFor={id ?? name}
      className={cn(
        'flex w-full cursor-pointer items-center gap-x-4 text-sm font-medium',
        props.size === 'xs' && 'text-xs',
        props.labelClassName
      )}
    >
      <RadioInput id={id ?? name} {...props} />
      {label}
    </label>
  ) : (
    <RadioInput id={id ?? name} {...props} />
  );
};
