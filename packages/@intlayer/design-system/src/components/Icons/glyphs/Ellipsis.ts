import { createIcon } from '../createIcon';

export const Ellipsis = /* @__PURE__ */ createIcon(
  'ellipsis',
  [
    {
      path: 'M7 12.5A1 1 0 1 0 5 12.5 1 1 0 0 0 7 12.5M19 12.5A1 1 0 1 0 17 12.5 1 1 0 0 0 19 12.5M13 12.5A1 1 0 1 0 11 12.5 1 1 0 0 0 13 12.5',
    },
    { path: 'M6 12.5V12', isMoving: true },
    { path: 'M18 12.5V12', isMoving: true },
    { path: 'M12 12.5V12', isMoving: true },
  ],
  'stagger-pop'
);
