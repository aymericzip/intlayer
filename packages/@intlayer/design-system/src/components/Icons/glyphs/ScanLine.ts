import { createIcon } from '../createIcon';

export const ScanLine = /* @__PURE__ */ createIcon(
  'scan-line',
  [
    {
      path: 'M10 22C6.23 22 4.34 22 3.17 20.83 2 19.66 2 18.77 2 15',
      isSecondary: true,
    },
    {
      path: 'M22 15C22 18.77 22 19.66 20.83 20.83 19.66 22 17.77 22 14 22',
      isSecondary: true,
    },
    {
      path: 'M14 2C17.77 2 19.66 2 20.83 3.17 22 4.34 22 5.23 22 9',
      isSecondary: true,
    },
    {
      path: 'M10 2C6.23 2 4.34 2 3.17 3.17 2 4.34 2 5.23 2 9',
      isSecondary: true,
    },
    { path: 'M2 12H22', isMoving: true },
  ],
  'stagger-pop'
);
