import { useMagneticEffect } from '@intlayer/design-system/hooks';
import type { FC } from 'react';
import { Link, type LinkProps } from './Link';

/** Main action of a landing page: a `Link` attracted by a mouse close to it. */
export const MagneticLink: FC<Omit<LinkProps, 'ref'>> = (props) => {
  const linkRef = useMagneticEffect<HTMLAnchorElement>();

  return <Link {...props} ref={linkRef} />;
};
