import { createIcon } from '../createIcon';

export const ScanLine = /* @__PURE__ */ createIcon(
  'scan-line',
  [
    { path: 'M6 12H18', isMoving: true },
    {
      path: 'M8 21C7.07 21 6.61 21 6.22 20.92A4 4 0 0 1 3.08 17.78C3 17.39 3 16.93 3 16',
      isMoving: true,
    },
    {
      path: 'M16 21C16.93 21 17.39 21 17.78 20.92A4 4 0 0 0 20.92 17.78C21 17.39 21 16.93 21 16',
      isMoving: true,
    },
    {
      path: 'M8 3C7.07 3 6.61 3 6.22 3.08A4 4 0 0 0 3.08 6.22C3 6.61 3 7.07 3 8',
      isMoving: true,
    },
    {
      path: 'M16 3C16.93 3 17.39 3 17.78 3.08A4 4 0 0 1 20.92 6.22C21 6.61 21 7.07 21 8',
      isMoving: true,
    },
  ],
  'stagger-pop'
);
