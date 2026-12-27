import { createIcon } from '../createIcon';

export const AppWindow = /* @__PURE__ */ createIcon(
  'app-window',
  [
    {
      path: 'M2 12C2 7.29 2 4.93 3.46 3.46 4.93 2 7.29 2 12 2 16.71 2 19.07 2 20.54 3.46 22 4.93 22 7.29 22 12 22 16.71 22 19.07 20.54 20.54 19.07 22 16.71 22 12 22 7.29 22 4.93 22 3.46 20.54 2 19.07 2 16.71 2 12Z',
    },
    {
      path: 'M2 9.5H9M9 9.5H22M9 9.5V21.98',
      isSecondary: true,
      isMoving: true,
    },
    { path: 'M12 6H12', isMoving: true },
    { path: 'M9 6H9', isSecondary: true, isMoving: true },
    { path: 'M6 6H6', isSecondary: true, isMoving: true },
  ],
  'stagger-pop'
);
