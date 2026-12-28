import { createIcon } from '../createIcon';

export const Table = /* @__PURE__ */ createIcon(
  'table',
  [
    {
      path: 'M3.89 20.11C2.5 18.72 2.5 16.48 2.5 12 2.5 7.52 2.5 5.28 3.89 3.89S7.52 2.5 12 2.5C16.48 2.5 18.72 2.5 20.11 3.89S21.5 7.52 21.5 12C21.5 16.48 21.5 18.72 20.11 20.11S16.48 21.5 12 21.5C7.52 21.5 5.28 21.5 3.89 20.11',
    },
    { path: 'M3 9H21', isMoving: true },
    { path: 'M3 15H21', isMoving: true },
    { path: 'M15 3V21.5', isMoving: true },
  ],
  'stagger-pop'
);
