import { createIcon } from '../createIcon';

export const Globe = /* @__PURE__ */ createIcon(
  'globe',
  [
    { path: 'M2 12A10 10 0 1 0 22 12 10 10 0 1 0 2 12Z' },
    {
      path: 'M8 12A4 10 0 1 0 16 12 4 10 0 1 0 8 12Z',
      isSecondary: true,
      isMoving: true,
    },
    { path: 'M2 12H22', isSecondary: true },
  ],
  'turn-globe'
);
