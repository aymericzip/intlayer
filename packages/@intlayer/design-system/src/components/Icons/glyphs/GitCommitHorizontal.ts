import { createIcon } from '../createIcon';

export const GitCommitHorizontal = /* @__PURE__ */ createIcon(
  'git-commit-horizontal',
  [
    { path: 'M2 12L9 12', isSecondary: true, isMoving: true },
    { path: 'M15 12L22 12', isSecondary: true, isMoving: true },
    {
      path: 'M15 12C15 13.65 13.66 15 12 15 10.34 15 9 13.65 9 12 9 10.34 10.34 9 12 9 13.66 9 15 10.34 15 12Z',
    },
  ],
  'stagger-pop'
);
