---
name: intlayer-database
description: Stores app data (products, articles, user posts, listings) in typed multilingual tables with Intlayer Database (`@intlayer/db`). Use when the user asks to "add a database", "store products / articles / user content", "translate database records", "let users edit their own records", or uses `createDB`, `db.<table>`, `translatable()` or `id()`.
metadata:
  author: Intlayer
  url: https://intlayer.org
  license: Apache-2.0
  category: productivity
  tags: [i18n, database, cms, auto-fill, zod]
  documentation: https://intlayer.org/doc/concept/database
  support: contact@intlayer.org
---

# Intlayer Database

Tables declared in zod in `intlayer.config.ts`, read and written with `db.<table>` from `@intlayer/db`, translated by Auto Fill. Use a dictionary for interface texts, a table for data created and listed in bulk.

## Declare and push

```ts fileName="intlayer.config.ts"
schemas: {
  product: z.object({
    slug: z.string(),
    name: translatable(z.string().max(120)), // translated by Auto Fill
    price: z.number(),
    categoryId: id('category'), // reference, checked on every write
  }),
},
database: {
  tables: {
    product: { autoFill: true, publicRead: true, indexes: [['price']] },
  },
},
```

Then `npx intlayer config push`. Only `translatable()` fields go to the AI: keep slugs, prices and ids plain.

## Read and write

Each table is a typed export of `@intlayer/db`, the same on server, browser and React Native:

```ts
import { product } from "@intlayer/db";

const { items, cursor } = await product.list({
  where: { price: { lte: 50 } },
  locale: "fr",
  include: { category: true },
});
const productId = await product.insert({ ...data }, { locale: "en" }); // `locale` = source language
```

- The server (access key) reads and writes every table. Never expose `INTLAYER_CLIENT_SECRET` to the browser.
- The browser reads `publicRead` tables, plus the user's own records with auth (below). Other writes and variants fail with `SERVER_ONLY`.

## Server functions

Declare `query` / `mutation` in `.db.ts` files (or `.db.js`, `.db.jsx`…) next to the component using them. Intlayer finds them at build time, like `.content` files.

```ts fileName="src/comments/comments.db.ts"
export const addComment = mutation({
  key: "comment", // called on this export; a table or any other name
  validation: { postId: id("blogPost"), body: z.string().max(2000) },
  handler: async ({ db, request }, { postId, body }) => {
    const user = await getAppUser(request); // your own auth
    if (!user) throw new DatabaseError("UNAUTHORIZED");

    return db.comment.insert({ postId, body, authorId: user.id });
  },
});
```

```ts
import { comment } from "@intlayer/db";

await comment.addComment({ postId, body }); // same call on server and client
```

- Never import a `.db` file to call its functions: it raises `SERVER_ONLY` in the browser. Import its `key` from `@intlayer/db`.
- `key` is a string literal, read at build time. A name is unique per `key`, and can't be a table operation (`list`, `insert`…).
- `db.batch([...])` runs `comment.insertOperation(…)` and the like in one transaction: `import { db } from "@intlayer/db"`.
- Scripts run by Node.js without a bundler need `node --import @intlayer/db/register`; Bun needs nothing.
- Functions run on the server only by default. To call them from the browser, either wrap the call in a server function of the framework (Next.js Server Action, SvelteKit form action, TanStack Start `createServerFn`…), or let Intlayer Live run them: `liveContent.enabled: true` and `database.exposeFunctions: true`, with the app started by `intlayer live`. With `exposeFunctions`, any visitor can call every one of them: check the session in each handler first.
- To run them on another server (Hono, Express…), mount `createDBHandler()` (`@intlayer/db/handler`, `(request: Request) => Promise<Response>`) on a `POST` route and set its URL with `configureDBFunctions({ url })`.
- Call them from an event, an effect (`useQuery`) or server code, not while a component renders in the browser.

## Auth: users editing their own records

Intlayer never signs users in. It verifies the JWT of the app's auth provider (Better Auth `jwt` plugin, Clerk, Firebase, Supabase, Auth0…), signed with `RS256`, `ES256` or `EdDSA`. The token's `sub` is the user id.

```ts fileName="intlayer.config.ts"
database: {
  auth: {
    jwt: { jwksURL: 'https://my-app.com/api/auth/jwks', issuer: 'https://my-app.com', audience: 'intlayer' },
  },
  tables: {
    restaurant: {
      indexes: [['ownerId'], ['status']],
      publicRead: { where: { status: 'published' }, fields: ['name', 'city'] },
      owner: {
        field: 'ownerId', // indexed z.string() holding the user id
        allow: ['read', 'insert', 'update', 'delete'],
        writableFields: ['name', 'city'],
      },
    },
  },
},
```

```ts fileName="src/main.ts"
configureDB({
  auth: createEndUserAuth({ getToken: () => authClient.getToken() }), // JWT or null
});
```

- `ownerId` is set from the token on insert and never changes. Another user's record answers `RECORD_NOT_FOUND`.
- Fields outside `writableFields` (`status`) are server-only: publish or moderate through a `mutation`.
- Public reads can only filter and sort on public fields.
- One owner per record: shared editing and quotas go in a `mutation`.

## References

- [Intlayer Database](https://intlayer.org/doc/concept/database.md)
- [Auto Fill](https://intlayer.org/doc/concept/auto-fill.md)
- [Studio](https://intlayer.org/doc/concept/studio.md)
- [Configuration](https://intlayer.org/doc/concept/configuration.md)
