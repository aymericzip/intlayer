import type { FC, HTMLAttributes, ReactNode } from 'react';
import { m } from '~/motion';

type AnimatedDivProps = {
  children?: ReactNode;
} & Pick<HTMLAttributes<HTMLDivElement>, 'className'>;

export const AnimatedDiv: FC<AnimatedDivProps> = ({ children, ...props }) => (
  <m.div
    initial={{ opacity: 0, y: 100 }}
    whileInView={{ opacity: 1, y: 0 }}
    {...props}
  >
    {children}
  </m.div>
);
