import { Container } from '@intlayer/design-system/container';
import type { LucideIcon } from 'lucide-react';
import type { FC, ReactNode } from 'react';
import { EmptyState } from '#components/EmptyState/EmptyState';
import { CopyableCode } from '#components/EmptyState/SetupSteps';

type AnalyticsEmptyStateProps = {
  Icon: LucideIcon;
  title: ReactNode;
  description: ReactNode;
  code: string;
  lang: 'bash' | 'typescript';
};

/** Shared installation and tracking examples for empty analytics reports. */
export const AnalyticsEmptyState: FC<AnalyticsEmptyStateProps> = ({
  Icon,
  title,
  description,
  code,
  lang,
}) => (
  <Container
    roundedSize="2xl"
    transparency="none"
    border
    borderColor="neutral"
    padding="none"
  >
    <EmptyState
      Icon={Icon}
      title={title}
      description={description}
      className="min-w-0 gap-3 px-4 py-8"
    >
      <CopyableCode
        code={code}
        lang={lang}
        className="max-w-full overflow-x-auto text-sm"
      />
    </EmptyState>
  </Container>
);
