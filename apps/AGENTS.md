## What

Frontend rules shared by the React apps: `studio`, `website`, `showcase`, `marketplace`. Not for `backend`. Each app adds its own rules in its `AGENTS.md`.

## Reuse the design system

Look in `packages/@intlayer/design-system/src/components` before writing any UI. If a component almost fits, adapt it there instead of copying it or overriding it with `!` classes.

| Need                               | Use                                                                                                 |
| ---------------------------------- | --------------------------------------------------------------------------------------------------- |
| Panel, card, table frame           | `Container` (`roundedSize`, `border`, `transparency`)                                               |
| Choice between a few options       | `SwitchSelector` (`shape="squircle"` on landings and toolbars), or `TabSelector` for tabs and links |
| Underlined tabs                    | `ChoiceTabs`, `isFullWidth` for equal tabs above a base line                                        |
| Text field                         | `Input`, `TextArea`                                                                                 |
| Markdown editing                   | `MarkdownEditor`, with a switch to plain text                                                       |
| Code block                         | `CodeBlock` (`/ide`), with a `CopyButton`                                                           |
| Large headline figure              | `AnimatedNumber`, a few per view. Never in lists, tables, chart labels or hints                     |
| `(i)` details                      | `Button` `icon-md` + `Popover`, with its arrow                                                      |
| Icon                               | `@intlayer/design-system/icons`, never `lucide-react`. Animated only inside links and buttons       |
| Framework, provider or forge logos | `TechLogo`                                                                                          |
| Dialog                             | `Modal` (`title`, `description`, `padding="md"`), buttons in `ModalActions`                         |
| Confirmation                       | `ConfirmModal`, `isDestructive` for a deletion                                                      |
| Toolbar button with a known icon   | `Button` `isExpanding`: icon only, label revealed on hover. `ExpandingContent` for a link           |
| Deletion button                    | `LongPressButton`, held until its red gradient is full                                              |

- Dialogs: never redraw the title, close button, Cancel button, border or scroll of a `Modal`. Escape cancels and Enter submits; set `isSubmittedOnEnter={false}` when the dialog can open while the user types.
- Buttons of an `EmptyState` always show their label: never `isExpanding` there.
- Corners are squircles. `Container`, `Button` and `Input` already draw them: never frame a table or a card with a plain `rounded-*`.
- Apps read the design system from its `dist`: check that it was rebuilt before you conclude that a change has no effect.
- `MarkdownEditor` has no node for tables or custom components and drops them. Convert them first (`apps/website/src/components/MarkdownLandingPage/editor/richSource.ts`).

## Visual style

- Keep it calm: large medium-weight titles, short texts, neutral colors. Use color for meaning or for a specimen, not as decoration.
- One idea per section, and at most two columns to read. Fold long code behind an accordion.
- Tables: few words per cell, moderate font size, `Platform` as first header when columns are products, product names in bold.
- Pages of the same family share components and tone, but not the same layout.
- Check light and dark themes.

## Code samples

- Every command, terminal output and file is highlighted by Shiki, never one flat color.
- In `website`, use `CodePanel` for a block, and `ProductLanding/highlight/` for what `CodeBlock` cannot do: lines revealed one by one, inline code, terminal output (`ansi`).
- Show the framework selector when the sample depends on the framework. Check that the code changes for each choice.
- Samples must match the real API and the real CLI output. Read the source before writing them.

## Motion and scroll

- Follow the native scroll: no scroll hijacking, and a visitor can always scroll past an animation.
- Respect `prefers-reduced-motion`: show the final state. Content must also be readable before hydration.
- Links to a `#section` scroll with an animation (`ProductLanding/scrollToSection.ts`). Sections loaded on the way move the target, so measure it during the scroll.
- Below `lg`, pin nothing over the text: each text is followed by its own visual, which plays once on screen (`ProductStory/InlineStage.tsx`).
- Give lazy sections a placeholder close to their real height.

## Product demos

- Build product interfaces in HTML with sample data. No screenshots, no videos.
- Make them interactive: a visible switch, field or tab must react to the visitor.
- Show the whole window. Do not zoom inside a frame.

## Content

- All visible text and `aria-label` live in `.content.ts` files, translated in every locale of `@utils/intlayer-config`. Hebrew is `he-IL`, not `he`.
- Write short, simple sentences. Say "Open Studio", not "Open the dashboard".
- Check facts in the code or the docs, and claims about competitors in their official docs. Add one comparison row where the others do better.
- Commands, flags, file names and units stay left to right in RTL locales: `dir="ltr"` or `<bdi dir="ltr">`.
- Japanese titles need `[word-break:auto-phrase]`, so that words are not cut.

## Accessibility and SEO

- One `h1` per page, then ordered titles. A rendered document inside a page must not add another `h1`.
- Everything works with the keyboard, with a visible focus. Icon-only buttons need a `label`.
- Hidden or faded interfaces are `inert`.
- Validate values read from `localStorage` before using them: an old value must not crash the page.

## New public page (`website`)

Update together: the path in `packages/@intlayer/design-system/src/routes.ts`, the route and its metadata content file, `src/siteRoutes.ts` (sitemap and prerender), and `server/middleware/1.redirects.ts` if a URL moved.

## Before finishing

1. Open the page and look at it: desktop (1440) and phone (390), light and dark, `/fr` and `/ar`. Types and tests do not show a broken layout.
2. Click every control you added.
3. From the app folder: `bunx tsc --noEmit` and `bun test --isolate`.
4. From the root: `bun lint` and `bun fmt --check`.
