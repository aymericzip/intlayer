/** Classes giving a sidebar button the size and alignment of the items. */
export const getSidebarButtonClassName = (isCollapsed: boolean): string =>
  isCollapsed
    ? 'min-h-9.5 w-full justify-center! px-0! text-text/80'
    : 'min-h-8 rounded-lg! px-4! font-normal text-text/80';
