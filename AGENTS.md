Intlayer: open-source i18n monorepo. Bun + Turborepo. Ships npm packages (React, Next.js, Vue, Svelte, Angular…) + hosted platform (backend + Studio).

Sub-AGENTS.md per workspace:

- `apps/AGENTS.md` — frontend rules shared by the React apps
- `apps/backend/AGENTS.md` — Fastify REST API
- `apps/github-app/AGENTS.md` — GitHub App (repository tokens, CI setup pull request)
- `apps/studio/AGENTS.md` — Intlayer Studio (TanStack Start) - studio.intlayer.org
- `apps/website/AGENTS.md` — TanStack Start marketing/docs site - intlayer.org
- `apps/showcase/AGENTS.md` — TanStack Start showcase app - showcase.intlayer.org
- `apps/marketplace/AGENTS.md` — TanStack Start marketplace app - marketplace.intlayer.org
- `packages/@intlayer/chrome-extension/AGENTS.md` — i18n inspector Chrome extension
- `packages/@intlayer/design-system/AGENTS.md` — shared UI + TanStack Query hooks
- `packages/@intlayer/design-system/src/components/Icons/AGENTS.md` — icon set and its motions
- `packages/@intlayer/api/AGENTS.md` — typed fetch client
- `packages/@intlayer/core/AGENTS.md` — dictionary interpreter & transpiler
- `packages/intlayer/AGENTS.md` — main user package + CLI

## Repo layout

```
apps/
  studio/            Intlayer Studio (CMS, databases, analytics)
  backend/           Fastify API server
  github-app/        GitHub App service
  website/           TanStack Start marketing/docs site (deployed)
  showcase/          Showcase app

packages/
  intlayer/          Main user package + CLI entry point
  @intlayer/
    core/            Dictionary interpreter, transpiler, formatters
    config/          Config loader & types
    api/             Typed fetch client for backend REST API
    backend-contract/  REST contract (routes + zod schemas) shared by backend, api, OpenAPI
    design-system/   Shared React UI + TanStack Query hooks
    types/           Shared TS types (no runtime)
    cli/             CLI implementation
    editor/          Visual editor core (framework-agnostic)
    lsp/             LSP implementation
    mcp/             MCP server for IDE automation
    babel/swc/webpack/vite/  Build-tool compiler plugins

  react-intlayer/    React hooks & provider
  next-intlayer/     Next.js integration
  vue-intlayer/      Vue integration
  (one package per framework)

utils/
  ts-config/         Shared tsconfig base
  tsdown-config/     Shared tsdown build config

plugins/
  sync-json-plugin/  JSON sync plugin
  sync-po-plugin/    PO file sync plugin
```

## Commands (run from root)

Package manager: **Bun 1.5**.

```sh
bun run build             # build all publishable packages + backend
bun run turbo build --filter=./apps/studio
bun run turbo build --filter=./packages/react-intlayer
bun lint                  # lint the repository
bun lint --fix
bun fmt --check           # check formatting
bun fmt                   # apply formatting
bun run check:style       # lint and check formatting
bun check -p scripts      # check one TypeScript project
bun run typecheck         # check workspace projects sequentially
bun run test              # run workspace tests with Turbo (concurrency=2)
bun run test:examples     # build, start and request every app of examples/ (-t <app> for one)
```

`test:examples` needs the packages built first (`bun run build:ci`) and the latest Node LTS.
A new app in `examples/` must be added to `tests/examples/exampleApps.ts`.

## Content declaration flow

Users declare content in `.content.ts` files (co-located with components) using `t()` from `intlayer`. **Intlayer Compiler** (build-tool plugin) extracts at build time → emits JSON to `.intlayer/`. At runtime, `useIntlayer` (react-intlayer etc.) reads compiled dictionaries.

## Git

Except if explicitly formulated, you cannot use git commit, stash, push, pull or changing branch

## Commit conventions

Format: `<type>(<scope>): <subject>` — enforced by commitlint + husky.

- **type**: `feat|fix|refactor|style|chore|doc|test|perf|build|ci`
- **scope**: package/app name (optional, lower-case)
- **subject**: imperative, no capital start, no trailing period, in english
- Header ≤100 chars; body/footer lines ≤100 chars

## Tooling

- **bun lint** — lint (`.oxlintrc.json`). Suppress with `// oxlint-disable-next-line <rule> -- <reason>`.
- **bun fmt** — format (`.oxfmtrc.json`): 2-space indent, `printWidth: 80`, single quotes; sorts imports, Tailwind classes and `package.json`.
- **tsdown** — build tool per package (`tsdown.config.ts`).
- **Turborepo** — build graph; `^build` = build deps first.
- New packages → add to `scripts/package-build-order.ts`.

## Coding Rules (for final code)

That codebase apply a strict high code quality standard.
For code that is destined to be kept in the codebase, you should validate that points before finishing the task.

- Use full and clear var name, no abbreviations
- Use clean and strong typing, no any. Use Generic when possible
- Add JSDoc, but keep comment as concise as possible
- Use arrow functions
- Implement and test unit test when applicable and run bun test
- Assume dev server running; if not, wait 5sec, then 10sec, then 15sec, check output last save timestamp. If not updated, build manually.
- Always check if there functions that already exists in the project before creating a new one.

## Misc

- See [CONTRIBUTING.md](CONTRIBUTING.md) for contribution guidelines.
- Never run React Doctor.
