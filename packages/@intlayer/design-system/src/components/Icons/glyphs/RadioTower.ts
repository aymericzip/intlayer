import { createIcon } from '../createIcon';

export const RadioTower = /* @__PURE__ */ createIcon(
  'radio-tower',
  [
    {
      path: 'M19.14 2.08C20.91 3.88 22 6.35 22 9.08 22 11.84 20.88 14.33 19.08 16.14M5 16.22C3.15 14.4 2 11.88 2 9.08 2 6.31 3.12 3.81 4.94 2',
      isSecondary: true,
    },
    {
      path: 'M16.28 5.12C17.35 6.14 18 7.53 18 9.06 18 10.61 17.33 12.02 16.25 13.03M7.8 13.08C6.69 12.06 6 10.63 6 9.06 6 7.5 6.67 6.1 7.76 5.08',
      isSecondary: true,
      isMoving: true,
    },
    { path: 'M10 9.08A2 2 0 1 0 14 9.08 2 2 0 1 0 10 9.08Z', isMoving: true },
    {
      path: 'M12.5 11L16 22 12 17.27M12 17.27L10.5 15.5M12 17.27L8 22 11.5 11M12 17.27L13.5 15.5',
      isMoving: true,
    },
  ],
  'stagger-pop'
);
