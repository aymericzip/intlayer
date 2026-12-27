import { createIcon } from '../createIcon';

export const Settings2 = /* @__PURE__ */ createIcon(
  'settings-2',
  [
    {
      path: 'M10 9.5C10 11.16 8.66 12.5 7 12.5 5.34 12.5 4 11.16 4 9.5 4 7.84 5.34 6.5 7 6.5 8.66 6.5 10 7.84 10 9.5Z',
      isMoving: true,
    },
    {
      path: 'M20 14.5C20 12.84 18.66 11.5 17 11.5 15.34 11.5 14 12.84 14 14.5 14 16.16 15.34 17.5 17 17.5 18.66 17.5 20 16.16 20 14.5Z',
      isMoving: true,
    },
    { path: 'M17 11L17.04 2M7 2V6', isSecondary: true },
    { path: 'M7 13V22M17 22V18', isSecondary: true },
  ],
  'stagger-pop'
);
