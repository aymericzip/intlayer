'use client';

import { useTracker } from 'next-intlayer/analytics';
import type { ComponentProps, FC } from 'react';

type TrackedLinkProps = ComponentProps<'a'> & {
  /** Goal sent on click, listed in the Signals section of the Analytics page. */
  signal: string;
};

/** A link that tracks its clicks. The page around it stays on the server. */
export const TrackedLink: FC<TrackedLinkProps> = ({
  signal,
  href,
  children,
  ...props
}) => {
  const { track } = useTracker();

  return (
    <a href={href} {...props} onClick={() => track(signal)}>
      {children}
    </a>
  );
};
