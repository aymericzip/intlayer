import { createIcon } from '../createIcon';

export const VectorSquare = /* @__PURE__ */ createIcon(
  'vector-square',
  [
    {
      path: 'M6 4C6 5.1 5.1 6 4 6 2.9 6 2 5.1 2 4 2 2.9 2.9 2 4 2 5.1 2 6 2.9 6 4Z',
    },
    {
      path: 'M6 20C6 21.1 5.1 22 4 22 2.9 22 2 21.1 2 20 2 18.9 2.9 18 4 18 5.1 18 6 18.9 6 20Z',
    },
    {
      path: 'M22 4C22 5.1 21.1 6 20 6 18.9 6 18 5.1 18 4 18 2.9 18.9 2 20 2 21.1 2 22 2.9 22 4Z',
    },
    {
      path: 'M22 20C22 21.1 21.1 22 20 22 18.9 22 18 21.1 18 20 18 18.9 18.9 18 20 18 21.1 18 22 18.9 22 20Z',
    },
    { path: 'M6 20H18', isSecondary: true },
    { path: 'M18 4H6', isSecondary: true },
    { path: 'M20 18V6', isSecondary: true },
    { path: 'M4 6V18', isSecondary: true },
  ],
  'hop'
);
