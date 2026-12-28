import { createIcon } from '../createIcon';

export const Globe = /* @__PURE__ */ createIcon(
  'globe',
  [
    { path: 'M2 12A10 10 0 1 0 22 12 10 10 0 1 0 2 12ZM21 15H3M21 9H3' },
    {
      path: 'M8 12C8 18 12 22 12 22S16 18 16 12 12 2 12 2 8 6 8 12Z',
      isMoving: true,
    },
  ],
  'turn-globe'
);
