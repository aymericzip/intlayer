import {
  ChevronDown as ChevronDownIcon,
  type IconProps,
} from '@intlayer/design-system/icons';
import type { FC } from 'react';

export const ChevronDown: FC<IconProps> = (props) => (
  <ChevronDownIcon
    {...props}
    onClick={() => {
      window.scrollTo({
        top: window.innerHeight - 100,
        behavior: 'smooth',
      });
    }}
  />
);
