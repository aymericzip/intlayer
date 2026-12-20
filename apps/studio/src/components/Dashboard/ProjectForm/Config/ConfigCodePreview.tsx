import { CodeBlock } from '@intlayer/design-system/ide';
import { ScrollFade } from '@intlayer/design-system/scroll-fade';
import { cn } from '@intlayer/design-system/utils';
import type { FC } from 'react';

type ConfigCodePreviewProps = {
  /** Source of the configuration file. */
  children: string;
  /** Classes of the scroll area, to change its maximum height. */
  className?: string;
};

/** Scrollable configuration source; only the code fades, not its panel. */
export const ConfigCodePreview: FC<ConfigCodePreviewProps> = ({
  children,
  className,
}) => (
  <div className="overflow-hidden rounded-xl bg-text-opposite/80">
    <ScrollFade className={cn('max-h-156 p-6', className)}>
      <CodeBlock lang="typescript">{children}</CodeBlock>
    </ScrollFade>
  </div>
);
