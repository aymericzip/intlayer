Images used by the docs, the READMEs and the social previews.

## Visual style

Monochrome, white, built from squares. Same pattern as the Studio header (`apps/studio/src/components/Dashboard/DashboardContentLayout.tsx`). Applies to social previews and new illustrations.

### Colors

| Role                    | Value     |
| ----------------------- | --------- |
| Background              | `#ffffff` |
| Titles, logo, squares   | `#0a0a0a` |
| Subtitles, descriptions | `#737373` |

- White version everywhere, no dark variant
- Only the framework logos are in color. No gradient, no shadow, no accent color

### Square pattern

- 16px grid, squares of 12px at most (4px gap), sharp corners
- Squares grow and darken with the intensity: tiny pale dots at the edges, full squares in the dense areas
- Irregular on purpose: noise groups the squares into patches, and some are dimmed at random. Keep the seeds fixed so that renders are reproducible
- Never pure black: intensity is capped at 0.8, then the whole pattern is drawn at 62% opacity. The text must stand out first
- The pattern draws a subject (the globe, centered on Europe and Africa). It is not a background texture

### Typography

- Geist. Medium (500) for titles, Regular (400) for the rest. No bold
- Tight letter spacing on titles: `-0.035em` on page cards, `-0.045em` on the GitHub preview
- Sentence case, left aligned

### Layout

- Text on the left, globe on the right, cropped by the right edge. The text never overlaps the globe, the framework logos can
- From top to bottom: Intlayer logo, title and optional subtitle, row of framework logos
- Framework order: React, Next.js, Vue, Nuxt, Svelte, Angular, Solid, Astro
- One message per image. No feature grid, no screenshot, no window frame

## Social previews

| Image                         | Size     | Where                                                   |
| ----------------------------- | -------- | ------------------------------------------------------- |
| Page cards (`/api/og`)        | 1200x630 | Rendered per page, from the page title                  |
| GitHub (`social_preview.png`) | 1280x640 | Uploaded by hand in Settings > General > Social preview |

GitHub wording, same as the main README:

- Title: The i18n layer for any framework
- Subtitle: Per-component or centralized content. Works with your i18next, next-intl or vue-i18n API.

Do not edit `social_preview.png` by hand. Change `packages/@intlayer/design-system/scripts/generateSocialPreviews.tsx`, then from `packages/@intlayer/design-system`:

```sh
bun scripts/generateSocialPreviews.tsx && bun oxfmt src/utils/og-image
```

This also regenerates the background of the page cards. After a design change:

- Bump `OG_IMAGE_VERSION` in `src/utils/og-image/ogImagePath.ts`, cards are cached for a year
- Rebuild the design system, the apps read its `dist`
- Check a short title, a long one (150 characters) and a Chinese or Japanese one
- Upload `social_preview.png` again on GitHub
