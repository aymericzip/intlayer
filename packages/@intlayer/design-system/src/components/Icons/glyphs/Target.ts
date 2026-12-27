import { createIcon } from '../createIcon';

export const Target = /* @__PURE__ */ createIcon(
  'target',
  [
    {
      path: 'M22 12C22 17.52 17.52 22 12 22 6.48 22 2 17.52 2 12 2 6.48 6.48 2 12 2 17.52 2 22 6.48 22 12Z',
    },
    { path: 'M2 12L5 12', isSecondary: true },
    { path: 'M19 12L22 12', isSecondary: true },
    { path: 'M12 22L12 19', isSecondary: true },
    { path: 'M12 5L12 2', isSecondary: true },
    { path: 'M12 12H10M12 12H14M12 12V14M12 12L12 10' },
  ],
  'spin'
);
