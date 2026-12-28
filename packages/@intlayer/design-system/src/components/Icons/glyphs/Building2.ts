import { createIcon } from '../createIcon';

export const Building2 = /* @__PURE__ */ createIcon(
  'building-2',
  [
    {
      path: 'M3 22V6.72C3 4.21 3 2.95 3.79 2.33S5.75 2.04 8.08 2.72L13.08 4.17C14.48 4.58 15.19 4.78 15.59 5.34 16 5.9 16 6.65 16 8.17V22',
    },
    {
      path: 'M16 10L18.15 10.64C19.52 11.06 20.21 11.26 20.6 11.79 21 12.32 21 13.04 21 14.48V22',
      isMoving: true,
    },
    { path: 'M8 9H11', isMoving: true },
    { path: 'M8 13H11', isMoving: true },
    {
      path: 'M12 22V19C12 18.06 12 17.59 11.71 17.29S10.94 17 10 17H9C8.06 17 7.59 17 7.29 17.29S7 18.06 7 19V22',
      isMoving: true,
    },
    { path: 'M2 22H22', isMoving: true },
  ],
  'stagger-pop'
);
