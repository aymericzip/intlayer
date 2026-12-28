import { createIcon } from '../createIcon';

export const EllipsisVertical = /* @__PURE__ */ createIcon(
  'ellipsis-vertical',
  [
    {
      path: 'M13 12.5A1 1 0 1 0 11 12.5 1 1 0 0 0 13 12.5M13 6.5A1 1 0 1 0 11 6.5 1 1 0 0 0 13 6.5M13 18.5A1 1 0 1 0 11 18.5 1 1 0 0 0 13 18.5',
    },
    { path: 'M12 12.5V12', isMoving: true },
    { path: 'M12 6.5V6', isMoving: true },
    { path: 'M12 18.5V18', isMoving: true },
  ],
  'stagger-pop'
);
