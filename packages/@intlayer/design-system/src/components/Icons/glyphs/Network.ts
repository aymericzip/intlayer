import { createIcon } from '../createIcon';

export const Network = /* @__PURE__ */ createIcon(
  'network',
  [
    {
      path: 'M8 5C8 6.66 6.66 8 5 8 3.34 8 2 6.66 2 5 2 3.34 3.34 2 5 2 6.66 2 8 3.34 8 5Z',
    },
    {
      path: 'M22 5C22 6.66 20.66 8 19 8 17.34 8 16 6.66 16 5 16 3.34 17.34 2 19 2 20.66 2 22 3.34 22 5Z',
    },
    {
      path: 'M8 19C8 20.66 6.66 22 5 22 3.34 22 2 20.66 2 19 2 17.34 3.34 16 5 16 6.66 16 8 17.34 8 19Z',
    },
    {
      path: 'M22 19C22 20.66 20.66 22 19 22 17.34 22 16 20.66 16 19 16 17.34 17.34 16 19 16 20.66 16 22 17.34 22 19Z',
    },
    { path: 'M8 19H16', isSecondary: true, isMoving: true },
    { path: 'M8 5H16', isSecondary: true, isMoving: true },
    { path: 'M19 16L19 8', isSecondary: true, isMoving: true },
    { path: 'M5 16L5 8', isSecondary: true, isMoving: true },
  ],
  'stagger-pop'
);
