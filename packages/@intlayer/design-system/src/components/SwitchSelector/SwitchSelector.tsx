'use client';

import { cn, cva, type VariantProps } from '@utils/cn';
import type { HTMLAttributes, ReactNode } from 'react';
import { PopoverHint } from '../Popover/hint';
import { useSwitchSelector } from './useSwitchSelector';

export type SwitchSelectorChoice<T = boolean> = {
  content: ReactNode;
  value: T;
  /** Popover shown on hover and focus, for the icon choices. */
  hint?: ReactNode;
  // `content` is also a (string) HTML attribute; the choice label wins.
} & Omit<HTMLAttributes<HTMLButtonElement>, 'content'>;
export type SwitchSelectorChoices<T> = SwitchSelectorChoice<T>[];

export const defaultChoices: SwitchSelectorChoices<boolean> = [
  { content: 'Off', value: false },
  { content: 'On', value: true },
];

export type SwitchSelectorColor =
  | 'neutral'
  | 'white'
  | 'black'
  | 'text'
  | 'error';

export type SwitchSelectorSize = 'xs' | 'sm' | 'md' | 'lg';

/** Outline of the switch: fully rounded, or a discreet squircle frame. */
export type SwitchSelectorShape = 'pill' | 'squircle';

export type SwitchSelectorBaseProps<T = boolean> = {
  choices?: SwitchSelectorChoices<T>;
  value?: T;
  defaultValue?: T;
  onChange?: (choice: T) => void;
  className?: string;
  itemClassName?: string;
  /** Extra classes for the sliding indicator (e.g. to match a custom radius). */
  indicatorClassName?: string;
  hoverable?: boolean;
  disabled?: boolean;
  [key: string]: any;
};

export type SwitchSelectorProps<T = boolean> = SwitchSelectorBaseProps<T> &
  VariantProps<typeof switchSelectorVariant> &
  VariantProps<typeof choiceVariant>;

export const switchSelectorVariant = cva(
  'flex h-fit w-fit cursor-pointer flex-row gap-2',
  {
    variants: {
      color: {
        neutral: 'border-neutral text-neutral',
        white: 'border-white text-white',
        black: 'border-black text-black',
        text: 'border-foreground text-foreground',
        error: 'border-error text-error',
      },
      shape: {
        pill: 'p-0.38 rounded-full border-[1.3px]',
        squircle:
          'rounded-xl border border-neutral/30 p-0.5 [corner-shape:squircle] supports-[corner-shape:squircle]:rounded-2xl',
      },
      disabled: {
        true: 'cursor-not-allowed opacity-50',
        false: '',
      },
    },
    order: ['color', 'shape', 'disabled'],
    defaultVariants: {
      color: 'text',
      shape: 'pill',
      disabled: false,
    },
  }
);

export const choiceVariant = cva(
  'z-1 flex-1 cursor-pointer text-sm font-medium whitespace-nowrap transition-all duration-300 ease-in-out aria-selected:cursor-default data-[indicator=true]:text-background motion-reduce:transition-none',
  {
    variants: {
      size: {
        xs: 'px-2 py-0.5 text-xs',
        sm: 'px-2 py-1 text-xs',
        md: 'p-2 text-sm',
        lg: 'p-4 text-base',
      },
      shape: {
        pill: '',
        squircle: 'flex items-center justify-center gap-2 rounded-lg px-3 py-0',
      },
    },
    order: ['size', 'shape'],
    compoundVariants: [
      { shape: 'squircle', size: 'xs', className: 'h-6 px-2' },
      { shape: 'squircle', size: 'sm', className: 'h-7.5' },
      { shape: 'squircle', size: 'md', className: 'h-9' },
      { shape: 'squircle', size: 'lg', className: 'h-12 px-4' },
    ],
    defaultVariants: {
      size: 'md',
      shape: 'pill',
    },
  }
);

export const indicatorVariant = cva(
  'absolute top-0 z-0 h-full w-auto transition-all duration-300 ease-in-out motion-reduce:transition-none',
  {
    variants: {
      color: {
        neutral: 'bg-neutral data-[indicator=true]:text-white',
        white: 'bg-white data-[indicator=true]:text-black',
        black: 'bg-black data-[indicator=true]:text-white',
        text: 'bg-foreground data-[indicator=true]:text-background',
        error: 'bg-error data-[indicator=true]:text-white',
      },
      shape: {
        pill: 'rounded-full',
        squircle:
          'rounded-lg [corner-shape:squircle] supports-[corner-shape:squircle]:rounded-xl',
      },
    },
    order: ['color', 'shape'],
    defaultVariants: {
      shape: 'pill',
    },
  }
);
/**
 * Component that allows the user to select one of the provided choices.
 * This component is horizontal.
 */
export const SwitchSelector = <T,>(props: SwitchSelectorProps<T>) => {
  const {
    choices = defaultChoices as SwitchSelectorChoices<T>,
    color = 'text',
    size = 'md',
    shape = 'pill',
    className,
    itemClassName,
    indicatorClassName,
  } = props;

  const {
    selectedIndex,
    indicatorIndex,
    handleChange,
    handleKeyDown,
    optionsRefs,
    indicatorRef,
    choiceIndicatorPosition,
    setHoveredIndex,
    disabled,
  } = useSwitchSelector(
    {
      choices,
      value: props.value,
      defaultValue: props.defaultValue,
      onChange: props.onChange,
      hoverable: props.hoverable,
      disabled: props.disabled,
    },
    'horizontal'
  );

  return (
    <div
      className={cn(
        switchSelectorVariant({ color, shape, disabled }),
        className
      )}
      role="tablist"
      aria-label={props['aria-label']}
      aria-disabled={disabled ? 'true' : undefined}
    >
      <div className="relative flex size-full flex-row items-center justify-center">
        {choices.map((choice, index) => {
          const { content, value, hint, ...buttonProps } = choice;

          const isKeyOfKey =
            typeof value === 'string' || typeof value === 'number';

          const isSelected = index === selectedIndex;
          const isIndicatorOwner = index === indicatorIndex;

          const key = isKeyOfKey ? value : index;

          const choiceButton = (
            <button
              {...buttonProps}
              type="button"
              className={cn(
                choiceVariant({
                  size,
                  shape,
                }),
                disabled && 'cursor-not-allowed',
                itemClassName
              )}
              key={key}
              role="tab"
              onClick={() => handleChange(value)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              aria-selected={isSelected ? 'true' : undefined}
              data-indicator={isIndicatorOwner ? 'true' : undefined}
              disabled={disabled}
              tabIndex={isSelected ? 0 : -1}
              ref={(el) => {
                optionsRefs.current[index] = el!;
              }}
              onMouseEnter={() => !disabled && setHoveredIndex(index)}
              onMouseLeave={() => !disabled && setHoveredIndex(null)}
            >
              {content}
            </button>
          );

          return hint ? (
            <PopoverHint
              key={key}
              hint={hint}
              className="h-full flex-1"
              panelClassName="px-3 py-2 text-nowrap text-text"
            >
              {choiceButton}
            </PopoverHint>
          ) : (
            choiceButton
          );
        })}

        {choiceIndicatorPosition && (
          <div
            className={cn(
              indicatorVariant({
                color,
                shape,
              }),
              indicatorClassName
            )}
            style={choiceIndicatorPosition}
            ref={indicatorRef}
          />
        )}
      </div>
    </div>
  );
};
