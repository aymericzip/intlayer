import { createIcon } from '../createIcon';

export const Ellipsis = /* @__PURE__ */ createIcon(
  'ellipsis',
  [
    { path: 'M3 12A2 2 0 1 0 7 12 2 2 0 1 0 3 12Z', isMoving: true },
    {
      path: 'M10 12A2 2 0 1 0 14 12 2 2 0 1 0 10 12Z',
      isSecondary: true,
      isMoving: true,
    },
    { path: 'M17 12A2 2 0 1 0 21 12 2 2 0 1 0 17 12Z', isMoving: true },
  ],
  'stagger-pop'
);
