## What

Icon set of every Intlayer app: Solar line duotone, published as `@intlayer/design-system/icons`. It replaces `lucide-react`, which must not come back. License and list of redrawn icons: `README.md`.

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

1. Find the `line-duotone` version of the icon in the [Solar set](https://icon-sets.iconify.design/solar/). Do not mix in another family. If Solar has none, draw it: 24 × 24 box, 1.5 stroke, round ends.
2. Copy a file of `glyphs/`, set the kebab-case name and paste the paths, rounded to 2 decimals. Convert `circle`, `ellipse` and `rect` to paths.
3. Set `isSecondary` on the paths that have `opacity=".5"`. Small signs (chevron, check, cross, plus) and icons that can be filled (star, heart, play) use the `linear` version, with no second tone.
4. Choose a motion, or none.
5. Export the icon from `index.ts`. If you drew it, add it to the list in `README.md`.
6. If it points to a side (arrow, chevron), add its class to `rtl-mirror-icons` in `styles/globals.css`.

## Motion

- An icon moves only inside an action (link, button, tab, menu item…), on hover or keyboard focus. Never animate an icon that only illustrates a text.
- The motion is the third argument of `createIcon`. Pick one that fits the meaning: an arrow slides its own way, a bell swings, bars grow.
- `grow`, `turn-globe`, `stagger-lift` and `stagger-pop` move only the paths marked `isMoving`. The other motions move the whole icon.
- A new motion needs a value in `IconMotion`, and a rule and keyframes in `styles/icons.css`. Keep it under 1 second, played once, on `transform` only (`opacity` if needed), inside the `prefers-reduced-motion` block.
- Loaders spin with `animate-spin`: give them no motion.

## Before finishing

Run `bun test --isolate src/components/Icons` from the design system, rebuild it, then look at the icon at 16 px in light and dark themes.
