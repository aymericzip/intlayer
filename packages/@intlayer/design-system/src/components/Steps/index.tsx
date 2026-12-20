import { cn } from '@utils/cn';
import type { FC, HTMLAttributes, OlHTMLAttributes, ReactNode } from 'react';
import { useIntlayer } from 'react-intlayer';
import { H3 } from '../Headers';

const slugify = (text: string) =>
  String(text)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\s+/g, '-')
    .toLowerCase();

type StepSpacing = 'md' | 'sm' | 'xs';

/**
 * CSS variables per spacing, inherited by every `Step` below the element that sets them:
 * `--step-offset` (connector + content top), `--step-gap` (content gap),
 * `--step-end` (content bottom), `--step-tail` (last step's fading connector).
 */
const STEP_SPACING_VARIABLES: Record<StepSpacing, string> = {
  md: '[--step-offset:--spacing(10)] [--step-gap:--spacing(8)] [--step-end:--spacing(8)] [--step-tail:--spacing(40)]',
  sm: '[--step-offset:--spacing(4)] [--step-gap:--spacing(2)] [--step-end:0px] [--step-tail:--spacing(10)]',
  xs: '[--step-offset:--spacing(2)] [--step-gap:--spacing(1)] [--step-end:0px] [--step-tail:--spacing(10)]',
};

type StepProps = HTMLAttributes<HTMLLIElement> & {
  number: number | string;
  title?: string;
  isOptional?: boolean;
  /** Overrides the spacing inherited from the parent `Steps`. */
  spacing?: StepSpacing;
  children: ReactNode;
};

/** Must be rendered inside `Steps`, which provides the spacing variables. */
export const Step: FC<StepProps> = ({
  number,
  title,
  isOptional = false,
  spacing,
  children,
  className,
  ...props
}) => {
  const { stepLabel, optionalLabel } = useIntlayer('steps');

  return (
    <li
      className={cn(
        'group relative flex w-full flex-1 gap-4',
        spacing && STEP_SPACING_VARIABLES[spacing],
        className
      )}
      {...props}
    >
      <div className="flex flex-col max-md:hidden" aria-hidden="true">
        <div className="ms-4 h-(--step-offset) border-s border-dashed border-text/20 group-first-of-type:hidden" />
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full border-2 border-dotted border-text/30 bg-background text-base font-black text-foreground/70 group-first-of-type:mt-(--step-offset) max-md:hidden">
          {number}
        </span>
        <div className="ms-4 flex-1 border-s border-dashed border-text/20 group-last-of-type:h-(--step-tail) group-last-of-type:flex-none group-last-of-type:[mask-image:linear-gradient(to_bottom,black,transparent)] group-last-of-type:[-webkit-mask-image:linear-gradient(to_bottom,black,transparent)]" />
      </div>

      <div className="mt-(--step-offset) mb-(--step-end) flex w-full min-w-0 flex-col gap-(--step-gap)">
        {title && (
          <div className="flex items-center gap-2">
            <H3
              isClickable
              id={`step-${number}-${slugify(title)}`}
              aria-label={`${stepLabel} ${number}: ${title}`}
              className="text-lg font-semibold text-foreground"
            >
              {title}
            </H3>
            {isOptional && (
              <span className="ms-4 mb-2 rounded-full bg-neutral/15 px-3 py-1 text-xs text-foreground/90">
                {optionalLabel}
              </span>
            )}
          </div>
        )}
        {children}
      </div>
    </li>
  );
};

type StepsProps = OlHTMLAttributes<HTMLOListElement> & {
  /** Vertical spacing of every child `Step`, set once as CSS variables. */
  spacing?: StepSpacing;
  children: ReactNode;
};

export const Steps: FC<StepsProps> = ({
  spacing = 'md',
  children,
  className,
  ...props
}) => (
  <ol
    className={cn(
      'list-none',
      STEP_SPACING_VARIABLES[spacing] ?? STEP_SPACING_VARIABLES.md,
      className
    )}
    {...props}
  >
    {children}
  </ol>
);
