import { createIcon } from '../createIcon';

export const ListChecks = /* @__PURE__ */ createIcon(
  'list-checks',
  [
    {
      path: 'M3 7.39S4 8.04 4.5 9C4.5 9 6 5.25 8 4M3 18.39S4 19.05 4.5 20C4.5 20 6 16.25 8 15',
    },
    { path: 'M11 6H21', isMoving: true },
    { path: 'M11 12H21', isMoving: true },
    { path: 'M11 18H21', isMoving: true },
  ],
  'stagger-pop'
);
