import { createIcon } from '../createIcon';

export const Sun = /* @__PURE__ */ createIcon(
  'sun',
  [
    { path: 'M7 12A5 5 0 1 0 17 12 5 5 0 1 0 7 12Z' },
    { path: 'M12 2V4' },
    { path: 'M12 20V22' },
    { path: 'M4 12L2 12' },
    { path: 'M22 12L20 12' },
    { path: 'M19.78 4.22L17.56 6.25', isSecondary: true },
    { path: 'M4.22 4.22L6.44 6.25', isSecondary: true },
    { path: 'M6.45 17.56L4.22 19.78', isSecondary: true },
    { path: 'M19.78 19.78L17.56 17.56', isSecondary: true },
  ],
  'spin'
);
