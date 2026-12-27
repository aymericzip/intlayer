## What

Shared React UI library + TanStack Query API hooks. Used by `apps/studio`, `apps/website`, visual editor. Published as `@intlayer/design-system`.

## Commands

```sh
bun run dev          # tsdown --watch
bun run build        # tsdown build
bun run test         # bun test --isolate
bun lint --fix
bun fmt --check
bun run typecheck    # bun check -p tsconfig.types.json
```

## Sub-exports (always use specific, not barrel)

| Import path                               | Contents                                         |
| ----------------------------------------- | ------------------------------------------------ |
| `@intlayer/design-system`                 | All UI components (barrel)                       |
| `@intlayer/design-system/<component>`     | Single component (preferred, tree-shakes better) |
| `@intlayer/design-system/api`             | TanStack Query hooks (mutations + queries)       |
| `@intlayer/design-system/hooks`           | Non-API React hooks                              |
| `@intlayer/design-system/editor`          | Visual editor states, contexts and hooks         |
| `@intlayer/design-system/providers`       | React context providers, `getQueryClient`        |
| `@intlayer/design-system/libs`            | Low-level helpers (e.g., `getAuthAPI`)           |
| `@intlayer/design-system/utils`           | Pure utilities (`cn`, class merging, etc.)       |
| `@intlayer/design-system/routes`          | Route path constants (`App_*_Path`)              |
| `@intlayer/design-system/og-image`        | `/api/og` URL builder (browser-safe)             |
| `@intlayer/design-system/og-image/server` | `/api/og` card renderer + route handlers         |
| `@intlayer/design-system/tailwind-config` | Shared Tailwind config                           |
| `@intlayer/design-system/css`             | Source Tailwind CSS                              |
| `@intlayer/design-system/css-output`      | Pre-built CSS                                    |

Named component sub-exports (`/button`, `/modal`, `/form`, `/input`, `/select`, `/loader`, `/toaster`, `/accordion`, `/badge`, `/breadcrumb`, `/table`, `/tabs`, `/tag`, `/pagination`, `/popover`, `/dropdown`, `/avatar`, …) map 1-to-1 with `src/components/` folders.

`/studio` holds the display parts of Intlayer Studio (settings cards and banners, members table, sidebar rows, page title…). Studio and the `<StudioView>` of the docs both render them: keep them free of data fetching and of `useIntlayer`, texts are props.

## Structure

```
src/
  components/   One folder per component; each exports from index.ts
  api/
    hooks/      TanStack Query hooks per domain (project.ts, user.ts, …)
    useIntlayerAPI.ts   Hook that instantiates @intlayer/api clients
  hooks/        Reusable React hooks (no API calls)
  editor/       Visual editor states, contexts and hooks (`@editor/index`)
  providers/    React providers (QueryClient, theme, etc.)
  libs/         Framework helpers (getAuthAPI, etc.)
  utils/        Pure functions (cn, formatters)
  routes.ts     All App_*_Path constants
  tailwind.config.ts
```

## API hooks conventions

- Queries: `useGetXxx(params?, options?)` — wraps `useAppQuery({ queryKey, queryFn, requireUser?, requireOrganization? })`
- Mutations: `useAddXxx()`, `useUpdateXxx()`, `useDeleteXxx()` — wraps `useMutation`; on success invalidates related query keys
- All hooks call `useProjectAPI()` / `useUserAPI()` / etc. (from `useIntlayerAPI`) to get typed fetch clients from `@intlayer/api`

## Adding new component

1. Create `src/components/MyComponent/index.ts` + implementation.
2. Add sub-export in `package.json#exports`: `"./my-component": { "types": "...", "import": "..." }`.
3. Re-export from `src/components/index.ts` for barrel.
4. Add to `tsdown.config.ts` entry points.

## Styling

Tailwind CSS v4. Use `cn()` from `@intlayer/design-system/utils`. Shared config: `src/tailwind.config.ts`.

`cn` (class merging) and `cva` (variants) are in-house, in `src/utils/cn`; never add `clsx`, `tailwind-merge`, `cnfast` or `class-variance-authority`.

- `classTable.ts` is the only list of Tailwind classes, read by the runtime and by the types. Add new Tailwind utilities there.
- `cn` with literal arguments is typed with its exact result, `string` as soon as an argument is unknown.
- `cva` needs `order: [...]` (every variant) as soon as it has two variants, otherwise its result is typed `string`.
- Classes of a component: `VariantClassName<typeof buttonVariants, { variant: 'outline'; size: 'sm' }>`.

## Nested radii

A rounded element close to the corner of a rounded parent follows `inner radius = outer radius - gap` (gap = padding between them), so both curves stay concentric.

- With squircle support, `Container` renders 12 (`lg`), 16 (`xl`), 24 (`2xl`), 32 (`3xl`) px; `Button`, `Link` and `Input` render 12 (`sm`), 16 (`md`) px.
- Panel or card holding default controls: `roundedSize="2xl"` with `p-2` or `p-3`. `Container` `xl` with `p-1` or `p-1.5` takes `sm` controls.
- Gap of 0: same radius as the parent, or `overflow-hidden` on the parent. Beyond 16px the radii are independent, but the inner one is never the larger.
- A `rounded-*` class on a squircle component also needs its `supports-[corner-shape:squircle]:rounded-*` pair, otherwise the squircle size of the component wins. Prefer `roundedSize`.

## RTL support

Components render in RTL locales (e.g. `ar`), where `<html dir="rtl">` is set.

- Use logical utilities, never physical ones: `ms`/`me`, `ps`/`pe`, `inset-s`/`inset-e`, `border-s`/`border-e`, `text-start`/`text-end`.
- Keep LTR islands with `dir="ltr"` on content that must not flip: code (`IDE/Code`, `IDE`), `Terminal`, `Carousel` controls.
- Directional lucide icons (arrow/chevron left/right) are mirrored by the `rtl-mirror-icons` utility (`styles/globals.css`). `Button`, `Link` and `Breadcrumb` already apply it; add it to other containers with directional icons. Rotated icons (`rotate-*`) are excluded, and external-link (↗) icons are not mirrored.
- JS that positions or drags in pixels must read the direction at runtime: `getComputedStyle(element).direction === 'rtl'` (see `Popover/dynamic.tsx`, `WithResizer`).
