import { createIcon } from '../createIcon';

export const SlidersHorizontal = /* @__PURE__ */ createIcon(
  'sliders-horizontal',
  [
    {
      path: 'M9.5 14C11.16 14 12.5 15.34 12.5 17 12.5 18.66 11.16 20 9.5 20 7.84 20 6.5 18.66 6.5 17 6.5 15.34 7.84 14 9.5 14Z',
    },
    {
      path: 'M14.5 4C12.84 4 11.5 5.34 11.5 7 11.5 8.66 12.84 10 14.5 10 16.16 10 17.5 8.66 17.5 7 17.5 5.34 16.16 4 14.5 4Z',
    },
    { path: 'M13 17H22', isSecondary: true, isMoving: true },
    { path: 'M11 7L2 6.96', isSecondary: true, isMoving: true },
    { path: 'M2 17H6', isSecondary: true, isMoving: true },
    { path: 'M22 7H18', isSecondary: true, isMoving: true },
  ],
  'stagger-pop'
);
