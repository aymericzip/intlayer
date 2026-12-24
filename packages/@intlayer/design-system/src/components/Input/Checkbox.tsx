import { cn, cva, type VariantProps } from '@utils/cn';
import type {
  DetailedHTMLProps,
  FC,
  InputHTMLAttributes,
  ReactNode,
} from 'react';

export const checkboxVariants = cva(
  [
    'appearance-none',
    'relative cursor-pointer border-2',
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

    // Corner shape
    'rounded-xl [corner-shape:squircle] supports-[corner-shape:squircle]:rounded-2xl',

    "after:absolute after:-inset-2 after:content-['']",
  ].join(' '),
  {
    variants: {
      variant: {
        default: '',
      },
      size: {
        xs: 'size-3 rounded-sm',
        sm: 'size-4 rounded-md',
        md: 'size-5 rounded-lg',
        lg: 'size-6 rounded-xl',
      },
      color: {
        neutral:
          'border-neutral/30 text-muted-foreground ring-neutral/15 checked:border-neutral checked:bg-neutral',
        light:
          'border-white/30 text-white ring-white/15 checked:border-white checked:bg-white',
        text: 'border-text/30 text-foreground ring-text/15 checked:border-text checked:bg-text',
        'text-inverse':
          'border-text-inverse/30 text-foreground-inverse ring-text-inverse/15 checked:border-text-inverse checked:bg-text-inverse',
        dark: 'border-neutral-800/30 text-neutral-800 ring-neutral-800/15 checked:border-neutral-800 checked:bg-neutral-800',
        error:
          'border-error/30 text-error ring-error/15 checked:border-error checked:bg-error',
        success:
          'border-success/30 text-success ring-success/15 checked:border-success checked:bg-success',
        custom:
          'border-custom/30 text-custom ring-custom/15 checked:border-custom checked:bg-custom',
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

export type CheckboxSize = 'xs' | 'sm' | 'md' | 'lg';

export type CheckboxColor =
  | 'neutral'
  | 'light'
  | 'text'
  | 'text-inverse'
  | 'dark'
  | 'error'
  | 'success'
  | 'custom';

export type CheckboxProps = Omit<
  DetailedHTMLProps<InputHTMLAttributes<HTMLInputElement>, HTMLInputElement>,
  'size'
> & {
  name: string;
  validationStyleEnabled?: boolean;
  label?: ReactNode;
} & Omit<
    VariantProps<typeof checkboxVariants>,
    'validationStyleEnabled' | 'size' | 'color'
  > & {
    size?: CheckboxSize | `${CheckboxSize}`;
    color?: CheckboxColor | `${CheckboxColor}`;
    labelClassName?: string;
  };

const Input: FC<CheckboxProps> = ({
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
    type="checkbox"
    name={name}
    className={cn(
      checkboxVariants({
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

export const Checkbox: FC<CheckboxProps> = (props) => {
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
      <Input id={id ?? name} {...props} />
      {label}
    </label>
  ) : (
    <Input id={id ?? name} {...props} />
  );
};
