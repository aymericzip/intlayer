import { createIcon } from '../createIcon';

export const List = /* @__PURE__ */ createIcon(
  'list',
  [
    {
      path: 'M4.5 5.5A.25 .25 0 1 1 4 5.5A.25 .25 0 0 1 4.5 5.5M4.5 12.5A.25 .25 0 1 1 4 12.5A.25 .25 0 0 1 4.5 12.5M4.5 19.5A.25 .25 0 1 1 4 19.5A.25 .25 0 0 1 4.5 19.5',
    },
    { path: 'M8 5.5H20', isMoving: true },
    { path: 'M8 12.5H20', isMoving: true },
    { path: 'M8 19.5H20', isMoving: true },
  ],
  'stagger-pop'
);
