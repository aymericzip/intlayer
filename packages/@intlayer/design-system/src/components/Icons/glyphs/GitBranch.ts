import { createIcon } from '../createIcon';

export const GitBranch = /* @__PURE__ */ createIcon(
  'git-branch',
  [
    {
      path: 'M17.68 10C19.06 10 20.18 8.88 20.18 7.5 20.18 6.12 19.06 5 17.68 5 16.3 5 15.18 6.12 15.18 7.5 15.18 8.88 16.3 10 17.68 10ZM17.68 10C17.68 12.34 15.45 13.59 12.09 13.59 8.72 13.59 6.5 14.67 6.5 17',
      isSecondary: true,
    },
    {
      path: 'M9 4.5C9 5.88 7.88 7 6.5 7 5.12 7 4 5.88 4 4.5 4 3.12 5.12 2 6.5 2 7.88 2 9 3.12 9 4.5Z',
      isMoving: true,
    },
    {
      path: 'M9 19.5C9 20.88 7.88 22 6.5 22 5.12 22 4 20.88 4 19.5 4 18.12 5.12 17 6.5 17 7.88 17 9 18.12 9 19.5Z',
      isMoving: true,
    },
    { path: 'M6.5 17L6.5 7', isMoving: true },
  ],
  'stagger-pop'
);
