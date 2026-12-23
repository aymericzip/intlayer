import { cn } from '@intlayer/design-system/utils';
import type { FC } from 'react';

export type DemoFrameProps = {
  src: string;
  title: string;
  /** A hidden frame stays mounted, so that it keeps its state. */
  isHidden?: boolean;
};

/** Embedded page of the demo section: the IDE or a running application. */
export const DemoFrame: FC<DemoFrameProps> = ({
  src,
  title,
  isHidden = false,
}) => (
  <iframe
    src={src}
    title={title}
    className={cn(
      'm-auto overflow-hidden rounded-lg border-0 max-md:h-175 max-md:w-full md:aspect-16/9 md:w-full',
      isHidden && 'hidden'
    )}
    sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
    loading="lazy"
  />
);
