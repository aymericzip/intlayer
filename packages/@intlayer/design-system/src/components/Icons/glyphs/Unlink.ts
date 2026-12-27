import { createIcon } from '../createIcon';

export const Unlink = /* @__PURE__ */ createIcon(
  'unlink',
  [
    { path: 'M2 8L8 10', isMoving: true },
    { path: 'M6 4L8 7', isMoving: true },
    {
      path: 'M11 6.56L14.7 2.94C16.16 1.51 18.76 1.74 20.51 3.46 22.27 5.17 22.5 7.72 21.04 9.15L18.14 12',
      isSecondary: true,
    },
    {
      path: 'M15 15.59L10.97 20C9.57 21.52 7.09 21.28 5.42 19.45 3.75 17.62 3.52 14.9 4.91 13.38L6.17 12',
      isSecondary: true,
    },
  ],
  'stagger-pop'
);
