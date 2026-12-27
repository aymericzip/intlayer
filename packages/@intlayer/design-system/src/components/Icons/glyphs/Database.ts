import { createIcon } from '../createIcon';

export const Database = /* @__PURE__ */ createIcon(
  'database',
  [
    { path: 'M4 18V6', isMoving: true },
    { path: 'M20 6V18', isMoving: true },
    {
      path: 'M4 6C4 8.21 7.58 10 12 10 16.42 10 20 8.21 20 6 20 3.79 16.42 2 12 2 7.58 2 4 3.79 4 6Z',
      isMoving: true,
    },
    {
      path: 'M20 12C20 14.21 16.42 16 12 16 7.58 16 4 14.21 4 12',
      isSecondary: true,
      isMoving: true,
    },
    {
      path: 'M20 18C20 20.21 16.42 22 12 22 7.58 22 4 20.21 4 18',
      isMoving: true,
    },
  ],
  'stagger-lift'
);
