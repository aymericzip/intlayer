import { createIcon } from '../createIcon';

export const Maximize = /* @__PURE__ */ createIcon(
  'maximize',
  [
    {
      path: 'M22 14C22 17.77 22 19.66 20.83 20.83 19.66 22 17.77 22 14 22',
      isSecondary: true,
    },
    { path: 'M10 22C6.23 22 4.34 22 3.17 20.83 2 19.66 2 17.77 2 14' },
    {
      path: 'M10 2C6.23 2 4.34 2 3.17 3.17 2 4.34 2 6.23 2 10',
      isSecondary: true,
    },
    { path: 'M14 2C17.77 2 19.66 2 20.83 3.17 22 4.34 22 6.23 22 10' },
  ],
  'hop'
);
