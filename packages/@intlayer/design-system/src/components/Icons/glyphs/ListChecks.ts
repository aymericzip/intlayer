import { createIcon } from '../createIcon';

export const ListChecks = /* @__PURE__ */ createIcon(
  'list-checks',
  [
    { path: 'M14 16L16.1 18.5 20 13.5' },
    { path: 'M21 6L3 6', isSecondary: true, isMoving: true },
    { path: 'M21 10L3 10', isSecondary: true, isMoving: true },
    { path: 'M10 14H3', isSecondary: true, isMoving: true },
    { path: 'M10 18H3', isSecondary: true, isMoving: true },
  ],
  'stagger-pop'
);
