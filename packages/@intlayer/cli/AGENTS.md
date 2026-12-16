For any change, update the doc (`docs/docs/en/cli/`).

Man pages are generated from the commander definitions (`createProgram` in `src/cli.ts`) into `dist/man` at build (`scripts/generateManPages.ts`, renderer `src/manPages.ts`). When a top-level command or alias is added or removed, update the `man` list in this `package.json` and in `packages/intlayer/package.json` (tests enforce both). `intlayer man --install` links the pages for users, since npm 12, Bun and pnpm no longer install them.
