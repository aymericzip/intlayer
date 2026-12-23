import { Container } from '@intlayer/design-system/container';
import type { FC } from 'react';
import { Skeleton } from '#components/Skeleton';

const CARD_KEYS = ['start', 'center', 'end'] as const;
const LINE_KEYS = ['first', 'second', 'third', 'fourth', 'fifth'] as const;

export const PricingSkeleton: FC = () => (
  <div className="flex flex-col items-center px-4 pt-16 pb-20 md:pt-24">
    <Skeleton className="h-14 w-80 max-w-full" />
    <Skeleton className="mt-6 h-12 w-160 max-w-full" />
    <Skeleton className="mt-8 h-10 w-72 rounded-full" />

    <div className="mt-10 grid w-full max-w-7xl justify-center gap-6 lg:grid-cols-3">
      {CARD_KEYS.map((cardKey) => (
        <Container
          key={cardKey}
          roundedSize="4xl"
          className="gap-6 p-8 max-lg:w-[min(34rem,88vw)] not-nth-2:max-lg:hidden"
        >
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-14 w-40" />
          <Skeleton className="h-10 w-full rounded-xl" />
          {LINE_KEYS.map((lineKey) => (
            <Skeleton key={lineKey} className="h-4 w-full" />
          ))}
        </Container>
      ))}
    </div>
  </div>
);
