import { createIcon } from '../createIcon';

export const Link2 = /* @__PURE__ */ createIcon(
  'link-2',
  [
    {
      path: 'M14.16 18.49L13.44 19.21C11.05 21.6 7.18 21.6 4.79 19.21 2.4 16.82 2.4 12.95 4.79 10.56L5.51 9.84',
      isSecondary: true,
    },
    { path: 'M9.84 14.16L14.16 9.84', isMoving: true },
    {
      path: 'M9.84 5.51L10.56 4.79C12.95 2.4 16.82 2.4 19.21 4.79 21.6 7.18 21.6 11.05 19.21 13.44L18.49 14.16',
      isSecondary: true,
    },
  ],
  'stagger-pop'
);
