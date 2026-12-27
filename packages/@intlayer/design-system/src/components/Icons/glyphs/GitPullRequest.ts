import { createIcon } from '../createIcon';

export const GitPullRequest = /* @__PURE__ */ createIcon(
  'git-pull-request',
  [
    {
      path: 'M8 5C8 6.66 6.66 8 5 8 3.34 8 2 6.66 2 5 2 3.34 3.34 2 5 2 6.66 2 8 3.34 8 5Z',
      isMoving: true,
    },
    {
      path: 'M8 19.74C8 21.39 6.66 22.74 5 22.74 3.34 22.74 2 21.39 2 19.74 2 18.08 3.34 16.74 5 16.74 6.66 16.74 8 18.08 8 19.74Z',
      isMoving: true,
    },
    { path: 'M5 16.74L5 8', isSecondary: true, isMoving: true },
    {
      path: 'M22 19C22 20.66 20.66 22 19 22 17.34 22 16 20.66 16 19 16 17.35 17.34 16 19 16 20.66 16 22 17.35 22 19Z',
      isMoving: true,
    },
    {
      path: 'M12 5L16.31 5C17.19 5 17.75 5.38 18.01 5.61L18.01 5.61C18.13 5.71 18.18 5.76 18.2 5.78 18.23 5.8 18.28 5.86 18.38 5.97 18.61 6.24 19 6.8 19 7.69L19 16M15 8L12 5 15 2',
      isSecondary: true,
    },
  ],
  'stagger-pop'
);
