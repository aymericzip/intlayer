import { createIcon } from '../createIcon';

export const EllipsisVertical = /* @__PURE__ */ createIcon(
  'ellipsis-vertical',
  [
    { path: 'M10 5A2 2 0 1 0 14 5 2 2 0 1 0 10 5Z', isMoving: true },
    {
      path: 'M10 12A2 2 0 1 0 14 12 2 2 0 1 0 10 12Z',
      isSecondary: true,
      isMoving: true,
    },
    { path: 'M10 19A2 2 0 1 0 14 19 2 2 0 1 0 10 19Z', isMoving: true },
  ],
  'stagger-pop'
);
