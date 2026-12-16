/**
 * Display label of a field key: camelCase words are spaced and the first
 * letter is capitalized, e.g. `viteLogoPanel` → `Vite Logo Panel`.
 */
export const formatFieldLabel = (fieldKey: string): string => {
  const spacedKey = fieldKey
    .replace(/([a-z\d])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2');

  return spacedKey.charAt(0).toUpperCase() + spacedKey.slice(1);
};
