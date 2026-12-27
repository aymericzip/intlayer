Images used by the docs, the READMEs and the social previews.

## Visual style

Black and white, rounded, with small squares as the brand pattern. Same pattern as the Studio header (`apps/studio/src/components/Dashboard/DashboardContentLayout.tsx`). Applies to social previews and new illustrations.

### Colors

| Role                    | Value     |
| ----------------------- | --------- |
| Background              | `#ffffff` |
| Titles, logo, squares   | `#0a0a0a` |
| Subtitles, descriptions | `#737373` |

- Social previews: white version only, opaque
- README cards (`readme/*.svg`): dark version only, see "README cards"
- Docs images: transparent background, one light and one dark version (see "Docs images")
- Social previews: only the framework logos are in color. No gradient, no shadow, no accent color
- Elsewhere, use color when it makes the image clearer: categories, severity, series, syntax, logos
- Categories: one hue each, as a pale fill with a darker border and text, explained by a legend. See `packages_dependency_graph_*.svg`
- No default or "action" color: a color always means something. What has no category stays black, white or gray

### Shapes

- Same language as the README cards: rounded panels with a light gradient and a thin border. Avoid sharp rectangles and long separator lines
- Icon tiles, locale badges, buttons and highlights: squircles (continuous curvature, not a plain `rx`)
- Code always has syntax colors: pink keywords, blue names, yellow functions, green strings, purple tags. Darker tones of the same colors in light mode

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

## README cards

`readme/*.svg` are dark cards, the same in both themes. The docs link these same files: do not export copies of them. They keep their own look:

- Rounded card, `#1c1c1c` to `#0a0a0a` background, faint squares (12px grid, 10% opacity at most) that gather near the edges
- Rounded panels with a thin gray border, window dots on code panels
- Pastel syntax colors: pink keywords, blue names, yellow functions, green strings
- Icon tiles, locale badges and highlighted rows in squircle, highlight in white

## Docs images

The dark version of `docs/assets/<path>` is `docs/assets/dark/<path>`. Docs keep linking the light one: the website shows the dark file in dark mode when it exists (`getDarkDocImageSource` in `apps/website/src/utils/localDocAsset.ts`).

| Role                    | Light     | Dark      |
| ----------------------- | --------- | --------- |
| Panels, tiles           | `#ffffff` | `#0a0a0a` |
| Titles, highlight       | `#0a0a0a` | `#fafafa` |
| Subtitles, descriptions | `#737373` | `#a3a3a3` |
| Borders                 | `#d4d4d4` | `#404040` |
| Grid lines              | `#e5e5e5` | `#262626` |

This applies to the images that have no README card.

### Format

Keep one file per image and theme, never an SVG and its WebP export side by side:

- **SVG first** for anything drawn (charts, diagrams, cards, icons): easy to edit, sharp at any size, and 2 to 6 times lighter than WebP here
- **WebP** for screenshots, photos and thumbnails, or when the SVG would be heavier. Lossless for interface screenshots (`cwebp -lossless -z 9 -metadata icc`): lighter than quality 90, with no artifacts
- **Animated WebP** for screen recordings, never GIF (see "Screen recordings")

An SVG shown in an `<img>` cannot load anything from outside, so it must be self-contained:

- Embed Geist as a base64 `@font-face`, limited to the characters used (`text=` parameter of Google Fonts), with Arial as fallback. After a text change, embed the subset again
- Embed bitmap logos as small PNGs (about 100px, reduced palette)
- Set `width`, `height` and `viewBox`, and leave the background transparent

Folders, mirrored in `dark/`:

- `compare/`: one card per comparison article, named after the article. "vs" between libraries, an arrow toward the `@intlayer/*` adapters
- `i18n_security/`, `t3_code/`: charts of these articles

Charts:

- Rounded cells, bars and dots. Color carries the data (severity, score, framework), never decoration
- Always label the values, color alone is not enough
- Keep the source and the read date in the footer. Never move a point or change a value for the layout
- Check the image at 700px wide: articles cap it at that width and at 65% of the screen height. Prefer wide formats, with text of at least 1/80 of the width

## Deprecated images (to be deleted soon)

These files are kept only because the READMEs of the 9.x packages on npm link them on the `main` branch (`github.com/aymericzip/intlayer/blob/main/docs/assets/...`): deleting them breaks the images of the npm pages. The published 9.x docs and skills also link the `chrome_extension*.png` and `intlayer_editor_hover_content.png` files, now replaced by their WebP version.

Do not add links to them. Delete them, and this section, once:

- the `latest` version of every package on npm has the new README (`readme/*.svg`)
- `git grep` finds no more link to them (the references in `.claude/skills/` still had some on 2026-12-23)

Files:

- `AI_translation.png`
- `CMS.webp`
- `autocompletion.png`
- `benchmark.png`
- `chrome_extension.png`
- `chrome_extension_audit_score.png`
- `chrome_extension_navigation.png`
- `compiler.webp`
- `config_file.png`
- `content_retrieval.png`
- `file_tree.png`
- `frameworks.webp`
- `interoperability.png`
- `intlayer_editor_hover_content.png`
- `javascript_content_management.jpg`
- `markdown.png`
- `mcp.png`
- `per_locale_content_declaration_file.png`
- `server_component.png`
- `star_banner.png`
- `static_rendering.webp`
- `url_routing.png`
- `vscode_extension.webp`

## Screen recordings

Animated WebP plays in the docs, on GitHub and in the VS Code extension page. The Marketplace packaging (`vsce`) only refuses SVG, so the extension README can use it too.

- **Lossless**: on interface text it is lighter than lossy WebP at quality 85 to 90, and lossy leaves faint blocks on flat backgrounds
- **1512px wide** at most: twice the width of an article. Reduce a Retina capture (3024px) by exactly half, so the text stays sharp
- **Steady frame rate**, 12 to 30 frames per second. Browsers play any frame of 10ms or less at 100ms, which makes the recording stutter
- Start from the original video, not from a GIF: its 256 colors add noise that changes on every frame and multiplies the size
- Aim for less than 5MB: record a small window, keep it under 15 seconds, avoid long scrolls

```sh
ffmpeg -i recording.mov -vf "fps=25,scale='min(1512,iw)':-2:flags=lanczos" -c:v libwebp_anim -lossless 1 -loop 0 recording.webp
```

Compare a few still frames with the source before replacing a recording: look for ghosts of previous frames on flat backgrounds.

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
