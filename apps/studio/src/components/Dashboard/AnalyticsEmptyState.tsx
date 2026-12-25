import type { SquareGlyphName } from '@intlayer/design-system/square-glyph';
import type { FC, ReactNode } from 'react';
import { EmptyState } from '#components/EmptyState/EmptyState';
import { CopyableCode } from '#components/EmptyState/SetupSteps';

type AnalyticsEmptyStateProps = {
  glyph: SquareGlyphName;
  title: ReactNode;
  description: ReactNode;
  code: string;
  lang: 'bash' | 'typescript';
  /** Extra action under the code. */
  children?: ReactNode;
};

/** Shared installation and tracking examples for empty analytics reports. */
export const AnalyticsEmptyState: FC<AnalyticsEmptyStateProps> = ({
  glyph,
  title,
  description,
  code,
  lang,
  children,
}) => (
  <EmptyState glyph={glyph} title={title} description={description}>
    <CopyableCode
      code={code}
      lang={lang}
      className="max-w-full overflow-x-auto text-sm"
    />
    {children}
  </EmptyState>
);
