import { createIcon } from '../createIcon';

export const Copy = /* @__PURE__ */ createIcon(
  'copy',
  [
    {
      path: 'M12 22H15C17.83 22 19.24 22 20.12 21.12 21 20.24 21 18.83 21 16V11C21 8.17 21 6.76 20.12 5.88 19.24 5 17.83 5 15 5H12C9.17 5 7.76 5 6.88 5.88 6 6.76 6 8.17 6 11V16C6 18.83 6 20.24 6.88 21.12 7.76 22 9.17 22 12 22Z',
      isMoving: true,
    },
    {
      path: 'M6 19C4.34 19 3 17.66 3 16V10C3 6.23 3 4.34 4.17 3.17 5.34 2 7.23 2 11 2H15C16.66 2 18 3.34 18 5',
      isSecondary: true,
      isMoving: true,
    },
  ],
  'stagger-lift'
);
