import { createIcon } from '../createIcon';

export const GitBranch = /* @__PURE__ */ createIcon(
  'git-branch',
  [
    {
      path: 'M7 19H13C15.83 19 17.24 19 18.12 18.12 19 17.24 19 15.83 19 13V10',
    },
    { path: 'M19 10C19.7 10 21.01 11.99 21.5 12.5', isMoving: true },
    { path: 'M19 10C18.3 10 16.99 11.99 16.5 12.5', isMoving: true },
    { path: 'M5 7V17', isMoving: true },
    { path: 'M3 5A2 2 0 1 0 7 5 2 2 0 1 0 3 5Z', isMoving: true },
    { path: 'M17 5A2 2 0 1 0 21 5 2 2 0 1 0 17 5Z', isMoving: true },
    { path: 'M3 19A2 2 0 1 0 7 19 2 2 0 1 0 3 19Z', isMoving: true },
  ],
  'stagger-pop'
);
