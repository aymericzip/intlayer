import type { FC, SVGProps } from 'react';
import { LogoBars, type LogoMotionProps } from './LogoBars';

export type LogoBaseProps = SVGProps<SVGSVGElement> & {
  bgColor?: string;
};

export const Logo: FC<LogoBaseProps & LogoMotionProps> = ({
  bgColor,
  isAnimated,
  ...props
}) => (
  <svg
    width="480"
    height="448"
    viewBox="0 0 480 448"
    fill="currentColor"
    xmlns="http://www.w3.org/2000/svg"
    preserveAspectRatio="xMidYMid"
    role="img"
    aria-label="Intlayer logo"
    {...props}
  >
    <LogoBars isAnimated={isAnimated} />
  </svg>
);
