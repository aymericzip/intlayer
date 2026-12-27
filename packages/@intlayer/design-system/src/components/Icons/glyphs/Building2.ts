import { createIcon } from '../createIcon';

export const Building2 = /* @__PURE__ */ createIcon(
  'building-2',
  [
    { path: 'M22 22L2 22', isMoving: true },
    {
      path: 'M17 22V6C17 4.11 17 3.17 16.41 2.59 15.83 2 14.89 2 13 2H11C9.11 2 8.17 2 7.59 2.59 7 3.17 7 4.11 7 6V22',
    },
    {
      path: 'M21 22V11.5C21 10.1 21 9.39 20.66 8.89 20.52 8.67 20.33 8.48 20.11 8.34 19.61 8 18.9 8 17.5 8',
      isSecondary: true,
      isMoving: true,
    },
    {
      path: 'M3 22V11.5C3 10.1 3 9.39 3.34 8.89 3.48 8.67 3.67 8.48 3.89 8.34 4.39 8 5.1 8 6.5 8',
      isSecondary: true,
      isMoving: true,
    },
    { path: 'M12 22V19', isMoving: true },
    { path: 'M10 5H14', isSecondary: true, isMoving: true },
    { path: 'M10 8H14', isSecondary: true, isMoving: true },
    { path: 'M10 11H14', isSecondary: true, isMoving: true },
    { path: 'M10 14H14', isSecondary: true, isMoving: true },
  ],
  'stagger-pop'
);
