/** Lowercase identifier, as repositories and packages are named. */
const SLUG_PATTERN = /^[\p{L}\p{N}_-]+$/u;

/**
 * Display name of a slug: `intlayer-vite-react-template` →
 * `Intlayer Vite React Template`. A name that is not a slug (spaces, dots or
 * uppercase letters) was written on purpose and is returned unchanged.
 */
export const formatSlugName = (name: string): string => {
  const isSlug = SLUG_PATTERN.test(name) && name === name.toLowerCase();

  if (!isSlug) return name;

  const words = name.split(/[-_]+/).filter(Boolean);

  if (words.length === 0) return name;

  return words
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};
