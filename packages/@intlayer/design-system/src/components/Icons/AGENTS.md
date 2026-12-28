## What

Icon set of every Intlayer app: Hugeicons free set, stroke rounded, published as `@intlayer/design-system/icons`. It replaces `lucide-react`, which must not come back. License: `README.md`.

## Structure

```
createIcon.tsx     Builds an icon component, `IconMotion` and `IconPart` types
glyphs/            One file per icon, so that a page only loads the icons it uses
index.ts           Exports, sorted by name
../../../styles/icons.css   Motions and their keyframes
```

## Use

- Apps: `import { ArrowRight } from '@intlayer/design-system/icons'`. Inside the design system: `@components/Icons`.
- Look in `index.ts` before adding an icon: names follow Lucide (`Trash2`, `ChevronDown`).
- Rename on import if a name clashes with a component: `Image as ImageIcon`. The set is not in the main barrel for that reason.
- Type a prop that receives an icon with `IconComponent`.
- Size with a class (`size-4`) or `size`, color with the text color. Stroke width is 1.5.
- An icon is hidden from screen readers by default. Label the button, or give the icon an `aria-label` if it carries meaning alone.

## Add an icon

1. Find the icon in the [free Hugeicons set](https://icon-sets.iconify.design/hugeicons/), MIT. Do not mix in another family. If there is none, draw it: 24 × 24 box, 1.5 stroke, round ends.
2. Look at the drawing, not only at its name: `table-01` is a piece of furniture and `rotate-left-01` a hand.
3. Copy a file of `glyphs/`, set the kebab-case name and paste the paths, rounded to 2 decimals. Convert `circle`, `ellipse` and `rect` to paths, and merge the paths that do not move into one.
4. Choose a motion, or none.
5. Export the icon from `index.ts`.
6. If it points to a side (arrow, chevron), add its class to `rtl-mirror-icons` in `styles/globals.css`.

## Motion

- An icon moves only inside an action (link, button, tab, menu item…), on hover or keyboard focus. Never animate an icon that only illustrates a text.
- The motion is the third argument of `createIcon`. Pick one that fits the meaning: an arrow slides its own way, a bell swings, bars grow.
- `grow`, `turn-globe`, `stagger-lift` and `stagger-pop` move only the paths marked `isMoving`. The other motions move the whole icon.
- A new motion needs a value in `IconMotion`, and a rule and keyframes in `styles/icons.css`. Keep it under 1 second, played once, on `transform` only (`opacity` if needed), inside the `prefers-reduced-motion` block.
- Loaders spin with `animate-spin`: give them no motion.

## Before finishing

Run `bun test --isolate src/components/Icons` from the design system, rebuild it, then look at the icon at 16 px in light and dark themes.
