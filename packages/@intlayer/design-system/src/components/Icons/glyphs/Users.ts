import { createIcon } from '../createIcon';

export const Users = /* @__PURE__ */ createIcon(
  'users',
  [
    {
      path: 'M18.5 20.5C18.27 17.57 15.84 15.25 12.81 15.05L12 15Q11.57 15.01 11.19 15.03C8.18 15.17 5.73 17.6 5.5 20.5',
      isMoving: true,
    },
    {
      path: 'M15.25 9.25A3.25 3.25 0 1 1 8.75 9.25 3.25 3.25 0 0 1 15.25 9.25',
      isMoving: true,
    },
    { path: 'M5.5 8.5A3.25 3.25 0 0 1 9.5 3.75', isMoving: true },
    { path: 'M18.5 8.5A3.25 3.25 0 0 0 14.5 3.75', isMoving: true },
    { path: 'M22 18C21.82 15.74 20 13.5 18 13', isMoving: true },
    { path: 'M2 18C2.18 15.74 4 13.5 6 13', isMoving: true },
  ],
  'stagger-lift'
);
