/** Joins the truthy class names. */
export const cn = (...classNames: (string | false | null | undefined)[]) =>
  classNames.filter(Boolean).join(' ');
