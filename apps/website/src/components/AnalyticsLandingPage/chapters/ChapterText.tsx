import { cn } from '@intlayer/design-system/utils';
import type { FC, PropsWithChildren, ReactNode } from 'react';
import { Reveal } from '~/components/ProductLanding/motion';

type ChapterTextProps = {
  title: ReactNode;
  description?: ReactNode;
  isCentered?: boolean;
  className?: string;
};

/** Question of a chapter, large enough to stand alone on the screen. */
export const ChapterText: FC<ChapterTextProps> = ({
  title,
  description,
  isCentered = false,
  className,
}) => (
  <Reveal
    className={cn(
      'flex flex-col gap-5',
      isCentered && 'items-center text-center',
      className
    )}
  >
    <h2 className="max-w-4xl text-4xl leading-[1.05] font-medium text-balance [word-break:auto-phrase] md:text-6xl">
      {title}
    </h2>
    {description && (
      <p className="max-w-xl text-lg leading-relaxed opacity-70">
        {description}
      </p>
    )}
  </Reveal>
);

type ChapterFigureProps = PropsWithChildren<{
  label: ReactNode;
  className?: string;
}>;

/** The one number of a chapter, with what it counts under it. */
export const ChapterFigure: FC<ChapterFigureProps> = ({
  label,
  className,
  children,
}) => (
  <p className={cn('flex flex-col gap-3', className)}>
    <span className="text-7xl leading-none font-medium tracking-tight md:text-9xl">
      {children}
    </span>
    <span className="max-w-sm text-base leading-snug text-balance opacity-70 md:text-lg">
      {label}
    </span>
  </p>
);
