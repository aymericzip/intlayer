/**
 * Whether the page runs on the Nuxt dev server. In its own file, out of the
 * card's code tab: Nitro rewrites `import.meta` everywhere in the server
 * bundle, the raw source strings included, which would break hydration.
 */
export const isDevelopment = import.meta.dev;
