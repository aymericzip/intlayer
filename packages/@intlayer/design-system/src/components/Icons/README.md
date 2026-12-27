# Icons

Line duotone icons from the [Solar icon set](https://www.figma.com/community/file/1166831539721848736) by 480 Design, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Paths were converted and rounded. `CornerDownLeft`, `CornerDownRight`, `Globe`, `Heading1` to `Heading3`, `RectangleEllipsis`, `RotateCcw`, `RotateCw`, `Shapes` and `WrapText` were redrawn for Intlayer.

```tsx
import { ArrowRight } from "@intlayer/design-system/icons";

<ArrowRight className="size-4" />;
```

- An icon moves only inside an action (link, button, tab, menu item…), on hover or keyboard focus. The motion is the third argument of `createIcon`, its keyframes are in `styles/icons.css`.
- To add an icon, copy a file of `glyphs/`, paste the paths of the `line-duotone` version and export it from `index.ts`. One file per icon keeps the page bundles small.
