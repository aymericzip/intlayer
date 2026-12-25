import { Container } from '@intlayer/design-system/container';

export const ProjectCardSkeleton = () => {
  return (
    <Container
      border
      borderColor="neutral"
      className="h-full overflow-hidden bg-background"
      roundedSize="3xl"
    >
      <div className="flex flex-1 flex-col">
        <div className="aspect-video animate-pulse bg-text/8 motion-reduce:animate-none" />
        <div className="flex-1 p-6 pb-4">
          {/* Title */}
          <div className="h-6 w-2/3 animate-pulse rounded-md bg-text/8 motion-reduce:animate-none" />
          {/* Description lines */}
          <div className="mt-2 flex flex-col gap-1.5">
            <div className="h-4 w-full animate-pulse rounded-md bg-text/8 motion-reduce:animate-none" />
            <div className="h-4 w-4/5 animate-pulse rounded-md bg-text/8 motion-reduce:animate-none" />
          </div>
        </div>
      </div>

      <div className="mt-auto px-6 pb-5">
        <div className="flex items-end justify-between gap-2">
          <div className="flex min-w-0 flex-wrap gap-1.5">
            <div className="h-5 w-16 animate-pulse rounded-full bg-text/8 motion-reduce:animate-none" />
            <div className="h-5 w-12 animate-pulse rounded-full bg-text/8 motion-reduce:animate-none" />
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <div className="h-5 w-20 animate-pulse rounded-md bg-text/8 motion-reduce:animate-none" />
          </div>
        </div>
      </div>
    </Container>
  );
};
