## What

Intlayer Studio. TanStack Start (SSR) + React. `https://studio.intlayer.org`. Manages projects, dictionaries, environments, members, translations, databases, analytics and access keys.

## Commands

```sh
bun run dev          # vite dev --port 3000
bun run build        # vite build
bun run test         # bun test --isolate
bun lint
bun lint --fix
bun fmt --check
bun check
```

## Path aliases (`imports` in package.json)

| Alias           | Resolves to        |
| --------------- | ------------------ |
| `#/*`           | `src/*`            |
| `#components/*` | `src/components/*` |
| `#layouts/*`    | `src/layouts/*`    |
| `#utils/*`      | `src/utils/*`      |
| `#hooks/*`      | `src/hooks/*`      |
| `#assets/*`     | `src/assets/*`     |

## Routing (TanStack Start / file-based)

Route tree auto-generated → `src/routeTree.gen.ts`. Never edit manually.

```
src/routes/
  __root.tsx                       Root layout (providers, head tags)
  {-$locale}/                      Locale segment (optional prefix)
    route.tsx                      Locale layout (IntlayerProvider)
    page.tsx                       Landing / home
    _dashboard/                    Authenticated dashboard shell
      route.tsx                    Dashboard layout (sidebar, navbar, auth barrier)
      index.tsx                    Default dashboard page
      projects.tsx / organization.tsx / profile.tsx / …
      _admin/                      Admin-only routes
      _editor/                     Dictionary editor routes
    _other/                        Unauthenticated pages (auth, 404, …)
  demo.tsx
  sitemap[.]xml.ts
```

Each route file: `export const Route = createFileRoute(...)({ ... })`. `head()`, `loader()`, `beforeLoad()` declared in same file.

## Content files (i18n)

Every route + most components have sibling `.content.ts` (same folder, same base name):

```
projects.tsx          ← component
projects.content.ts   ← translations via t()
```

Use `useIntlayer('key')` (client) or `getIntlayer('key', locale)` (server/SSR).

## State management

- **Server state**: TanStack Query via hooks from `@intlayer/design-system/api` (`useGetProjects`, `useUpdateProject`, …).
- **Session**: `useSession()` from `@intlayer/design-system/api` → `session`, `user`, `organization`, `project`, `environment`.
- **UI state**: `useSyncExternalStore`-based observables (e.g., `useDashboardRightPanel`).
- No Redux/Zustand — local state + TanStack Query.

## Component conventions

- Import UI from `@intlayer/design-system/<component-name>` (granular, not barrel).
- API hooks from `@intlayer/design-system/api`.
- Route constants from `@intlayer/design-system/routes`.
- Utils (`cn`, etc.) from `@intlayer/design-system/utils`.
- Prefer existing design-system components before writing custom ones.
- Icons: `lucide-react`.

## Auth & access control

- The `_dashboard` layout is the only guard of the dashboard: it requires a signed-in user on every page. Don't add an `AuthenticationBarrier` or a `validateAuth()` to a page.
- A page (or a `route.tsx` for its children) that needs more declares it: `staticData: { accessRule: 'organization-required' | 'project-required' | 'admin' }`. The layout checks it in `beforeLoad` and when the client session changes.
- Redirections depend on the failure only: signed out → login, no organization → `/organization`, no project → `/projects`, not admin → `/` (`#components/Auth/AuthenticationBarrier/accessValidation`).
- Outside of `_dashboard`: `<AuthenticationBarrier accessRule="authenticated">`.
- `src/utils/auth.tsx` exports `sessionQueryOptions` + `validateAuth()`.

## Documentation

The Studio user guides live in `docs/docs/en/studio/*.md`. They quote page URLs, `#section` hashes, button labels, roles and permissions, so a change here can make them wrong.

When you add, move, rename or remove a page, a settings section, a visible action or a permission:

- Update the matching guide in the same change, and its `updatedAt`. `navigation.md` lists every URL by task: check it each time.
- New page or feature: add it to `navigation.md`, and to a guide if it needs steps.
- Quote the English label of the `.content.ts` file, exactly as displayed.
- Check who can do the action in `apps/backend/src/utils/permissions.ts`, not only in the UI text.
- Renamed URL or hash: search the old one in `docs/docs/en` (other docs link to Studio too).
- Changed label, section or layout: update the interactive views of the docs too (`<StudioView>`, in `apps/website/src/components/DocPage/StudioView`). Their labels are copied from Studio into `studioGuide.content.ts`, in every locale. Their look comes from `@intlayer/design-system/studio`, shared with Studio: change it there rather than in one app.
- Edit the English version only, unless translations are requested. Follow `docs/AGENTS.md`.

## Tauri

App also builds as desktop. `tauri:dev` / `tauri:build` scripts exist, separate from web dev flow.

## RTL support

`<html dir>` is set from `getHTMLTextDir(locale)` in `src/layouts/RootHTMLLayout.tsx`. Check changes on an RTL locale (`ar`).

- Follow the design system RTL rules (`packages/@intlayer/design-system/AGENTS.md`): logical utilities, `dir="ltr"` islands, `rtl-mirror-icons`.
- Code, shell commands, keys/tokens and external content stay LTR: add `dir="ltr"`.
- Positions computed in JS (framer-motion `x`, `translateX`, `left`) do not flip on their own:
  - Prefer logical CSS (`insetInlineStart`).
  - Otherwise multiply by a direction factor: `getHTMLTextDir(locale) === 'rtl' ? -1 : 1` with `useLocale()`, or read `getComputedStyle(element).direction` at runtime.
- Infinite scroll keyframes use `--loop-direction` (`src/styles.css`). A new `horizontal-loop-*` class must be added to its `:dir(rtl)` selector.

## Fetching and error / success

Errors messages are implemented on the backend using:

```ts
const responseData = formatResponse<DictionaryAPI>({
  message: t({
    en: "...",
  }),
  description: t({
    en: "...",
  }),
  data: {},
});
```

or:

```ts
ErrorHandler.handleGenericErrorResponse(reply, "...");
```

`packages/@intlayer/design-system/src/providers/ReactQueryProvider.tsx` collect that messages and toast it from provider. Don't add other toast on client side.
