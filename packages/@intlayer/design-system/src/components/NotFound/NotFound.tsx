import type { FC, PropsWithChildren, ReactNode } from 'react';
import { NotFoundPattern } from './NotFoundPattern';

type NotFoundProps = PropsWithChildren<{
  title: ReactNode;
  description: ReactNode;
}>;

/**
 * Content of a 404 page: the number drawn in the brand squares, a text, and the
 * links given as children. It fills its parent, and renders no landmark.
 */
export const NotFound: FC<NotFoundProps> = ({
  title,
  description,
  children,
}) => (
  // The first row matches `TEXT_TOP_RATIO`: the number is drawn above the text.
  <section className="relative isolate grid min-h-160 w-full flex-1 grid-rows-[11fr_9fr] overflow-hidden">
    <NotFoundPattern className="-z-1" />
    <div className="row-start-2 flex flex-col items-center px-6 pb-12 text-center">
      <h1 className="text-4xl leading-[1.05] font-medium tracking-[-0.035em] text-balance text-foreground md:text-6xl">
        {title}
      </h1>
      <p className="mt-4 mb-8 max-w-md text-lg leading-relaxed text-balance text-neutral">
        {description}
      </p>
      {children}
    </div>
  </section>
);
